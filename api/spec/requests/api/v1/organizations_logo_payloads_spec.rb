# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Organization logo in other payloads', type: :request do
  let(:organization) { create(:organization) }
  let(:owner) { create(:company_member, :owner, organization: organization).user }

  before { Rails.cache.clear }

  def attach_logo(target)
    target.logo.attach(io: StringIO.new(EventImageFixture::PNG_BYTES), filename: 'logo.png',
                       content_type: 'image/png')
  end

  def publish_event(target = organization)
    create(:event, organization: target).tap { |event| create(:event_translation, event: event) }
  end

  def upload_logo
    file = Tempfile.new([ 'logo', '.png' ], binmode: true)
    file.write(EventImageFixture::PNG_BYTES)
    file.rewind
    put "/api/v1/organizations/#{organization.id}/logo",
        params: { logo: Rack::Test::UploadedFile.new(file.path, 'image/png', true) }, headers: auth_headers(owner)
    response.parsed_body.dig('data', 'logo_url')
  end

  def fetch(path, user: nil)
    get path, headers: user ? auth_headers(user) : {}
    expect(response).to have_http_status(:ok)
    body = response.parsed_body
    body.key?('data') ? body['data'] : body
  end

  # The logo_url of the organization in the public list and detail payloads of an event.
  def event_logo_urls(event)
    [ fetch('/api/v1/events').dig(0, 'organization', 'logo_url'),
      fetch("/api/v1/events/#{event.id}").dig('organization', 'logo_url') ]
  end

  # Number of queries that load Active Storage attachments or blobs while the block runs.
  def storage_queries(&block)
    count = 0
    counter = ->(*, payload) { count += 1 if payload[:sql].match?(/FROM "active_storage_/) }
    ActiveSupport::Notifications.subscribed(counter, 'sql.active_record', &block)
    count
  end

  it 'shows the uploaded logo in event payloads and busts their caches' do
    event = publish_event
    expect(event_logo_urls(event)).to eq([ nil, nil ])

    url = upload_logo

    expect(url).to start_with('/rails/active_storage/')
    expect(event_logo_urls(event)).to eq([ url, url ])
    expect(fetch("/api/v1/organizations/#{organization.id}/events", user: owner)
      .dig(0, 'organization', 'logo_url')).to eq(url)
  end

  it 'removes the logo from cached event payloads' do
    event = publish_event
    upload_logo
    expect(event_logo_urls(event)).to all(be_present)

    delete "/api/v1/organizations/#{organization.id}/logo", headers: auth_headers(owner)

    expect(event_logo_urls(event)).to eq([ nil, nil ])
  end

  it 'shows the uploaded logo to moderators and busts the cached queue on change' do
    moderator = create(:user, :moderator)
    path = '/api/v1/moderation/organizations?status=approved'
    owner
    expect(fetch(path, user: moderator).dig(0, 'logo_url')).to be_nil

    url = upload_logo

    expect(fetch(path, user: moderator).dig(0, 'logo_url')).to eq(url)
  end

  it 'preloads logos in the event and moderation lists' do
    moderator = create(:user, :moderator)
    [ organization, create(:organization), create(:organization) ].each do |target|
      attach_logo(target)
      publish_event(target)
    end

    [ [ '/api/v1/events', nil ], [ '/api/v1/moderation/organizations?status=approved', moderator ] ]
      .each do |path, user|
        # one query for the attachments and one for the blobs, however many organizations are listed
        expect(storage_queries { fetch(path, user: user) }).to eq(2)
      end
    publish_event
    expect(storage_queries { fetch("/api/v1/organizations/#{organization.id}/events", user: owner) }).to eq(2)
  end
end
