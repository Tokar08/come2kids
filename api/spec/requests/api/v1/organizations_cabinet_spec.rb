# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Organization cabinet', type: :request do
  let(:organization) { create(:organization) }
  let(:owner) { create(:company_member, :owner, organization: organization).user }
  let(:manager) { create(:company_member, :manager, organization: organization).user }
  let(:stranger) { create(:user) }
  let(:body) { response.parsed_body }

  before do
    create(:role, :owner)
    create(:role, :manager)
    organization.organization_translations.create!(locale: 'uk', name: 'Сонечко', description: 'Опис')
  end

  def translation(locale)
    organization.organization_translations.reload.find_by(locale: locale)
  end

  def upload(content, filename: 'logo.png', type: 'image/png')
    file = Tempfile.new([ 'logo', File.extname(filename) ], binmode: true)
    file.write(content)
    file.rewind
    Rack::Test::UploadedFile.new(file.path, type, true, original_filename: filename)
  end

  def png
    EventImageFixture::PNG_BYTES
  end

  def put_logo(user, file, target: organization)
    put "/api/v1/organizations/#{target.id}/logo", params: { logo: file }, headers: auth_headers(user)
  end

  def block!
    organization.update!(status: 'blocked', blocked_at: Time.current, block_reason: 'Fraud')
  end

  describe 'GET /api/v1/organizations/my' do
    it 'lists only the non-deleted organizations of the current user with the role' do
      owner
      create(:company_member, :manager, user: owner, organization: create(:organization, deleted_at: Time.current))
      create(:organization, :with_owner)

      get '/api/v1/organizations/my', headers: auth_headers(owner)

      expect(response).to have_http_status(:ok)
      expect(body['data']).to eq(
        [ { 'role' => 'owner',
            'organization' => { 'id' => organization.id, 'slug' => organization.slug, 'status' => 'approved',
                                'name' => 'Сонечко', 'logo_url' => nil } } ]
      )
    end

    it 'returns the manager role and falls back to the Ukrainian name' do
      get '/api/v1/organizations/my', params: { locale: 'en' }, headers: auth_headers(manager)

      expect(body.dig('data', 0, 'role')).to eq('manager')
      expect(body.dig('data', 0, 'organization', 'name')).to eq('Сонечко')
    end

    it 'returns an empty list without memberships' do
      get '/api/v1/organizations/my', headers: auth_headers(stranger)

      expect(body).to eq('data' => [])
    end

    it 'requires authentication' do
      get '/api/v1/organizations/my'

      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe 'GET /api/v1/organizations/:id' do
    it 'returns the details to the owner' do
      organization.update!(phone: '123', average_rating: 4.5, reviews_count: 2)

      get "/api/v1/organizations/#{organization.id}", headers: auth_headers(owner)

      expect(response).to have_http_status(:ok)
      expect(body['data'].keys).to match_array(
        %w[id slug status contact_email phone website address city logo_url rejection_reason block_reason
           approved_at average_rating reviews_count translations role]
      )
      expect(body['data']).to include('role' => 'owner', 'average_rating' => 4.5, 'reviews_count' => 2,
                                      'approved_at' => organization.reload.approved_at.iso8601,
                                      'translations' => { 'uk' => { 'name' => 'Сонечко', 'description' => 'Опис' },
                                                          'en' => nil })
    end

    it 'returns the details with the manager role, also while blocked' do
      block!

      get "/api/v1/organizations/#{organization.id}", headers: auth_headers(manager)

      expect(body['data']).to include('role' => 'manager', 'status' => 'blocked', 'block_reason' => 'Fraud')
    end

    it 'forbids a stranger and a moderator' do
      [ stranger, create(:user, :moderator) ].each do |user|
        get "/api/v1/organizations/#{organization.id}", headers: auth_headers(user)

        expect(response).to have_http_status(:forbidden)
      end
    end

    it 'requires authentication' do
      get "/api/v1/organizations/#{organization.id}"

      expect(response).to have_http_status(:unauthorized)
    end

    it 'answers 404 for a missing or deleted organization' do
      user = owner
      organization.update!(deleted_at: Time.current)

      [ organization.id, 0 ].each do |id|
        get "/api/v1/organizations/#{id}", headers: auth_headers(user)

        expect(response).to have_http_status(:not_found)
      end
    end
  end

  describe 'POST /api/v1/organizations with translations' do
    def request_creation(params)
      post '/api/v1/organizations', params: { organization: { contact_email: 'a@example.com' }.merge(params) },
                                    headers: auth_headers(stranger), as: :json
    end

    def created
      Organization.find(body.dig('organization', 'id'))
    end

    it 'stores both languages and transliterates the Ukrainian name into the slug' do
      request_creation(translations: { uk: { name: 'Веселка', description: 'Опис' },
                                       en: { name: 'Rainbow', description: 'About' } })

      expect(response).to have_http_status(:created)
      expect(body['organization'].keys).to match_array(%w[id slug status contact_email])
      expect(created.slug).to eq('veselka')
      expect(created.organization_translations.pluck(:locale, :name))
        .to contain_exactly(%w[uk Веселка], %w[en Rainbow])
    end

    it 'suffixes a taken slug, ignoring case' do
      create(:organization, slug: 'Veselka')
      create(:organization, slug: 'veselka-2')

      request_creation(translations: { uk: { name: 'Веселка' } })

      expect(response).to have_http_status(:created)
      expect(created.slug).to eq('veselka-3')
    end

    it 'falls back to a random suffix when the numbered slugs are taken' do
      [ 'veselka', *(2..9).map { |number| "veselka-#{number}" } ].each { |slug| create(:organization, slug: slug) }

      request_creation(translations: { uk: { name: 'Веселка' } })

      expect(created.slug).to match(/\Aveselka-\h{8}\z/)
    end

    it 'builds a valid slug from a Ukrainian-only name in either request locale' do
      %w[uk en].each do |locale|
        user = create(:user)

        post "/api/v1/organizations?locale=#{locale}",
             params: { organization: { contact_email: 'a@example.com', translations: { uk: { name: 'Їжачок' } } } },
             headers: auth_headers(user), as: :json

        expect(response).to have_http_status(:created)
        expect(response.parsed_body.dig('organization', 'slug')).to match(/\A[a-z0-9]+(-[a-z0-9]+)*\z/)
      end
    end

    it 'builds a valid slug from a name without any letters' do
      request_creation(translations: { uk: { name: '!!!' } })

      expect(response).to have_http_status(:created)
      expect(created.slug).to match(/\A\h{8}\z/)
    end

    it 'skips a blank English block' do
      request_creation(translations: { uk: { name: 'Веселка' }, en: { name: '', description: '' } })

      expect(response).to have_http_status(:created)
      expect(created.organization_translations.pluck(:locale)).to eq([ 'uk' ])
    end

    it 'requires Ukrainian and creates nothing without it' do
      expect { request_creation(translations: { en: { name: 'Rainbow' } }) }.not_to change(Organization, :count)

      expect(response).to have_http_status(:unprocessable_content)
      expect(body['details']).to contain_exactly(include('field' => 'translations.uk.name', 'error' => 'blank'))
    end

    it 'is atomic when English is invalid' do
      expect do
        request_creation(translations: { uk: { name: 'Веселка' }, en: { description: 'No name' } })
      end.not_to change(OrganizationTranslation, :count)

      expect(body['details']).to contain_exactly(include('field' => 'translations.en.name'))
    end

    it 'rejects a too long name instead of failing' do
      request_creation(translations: { uk: { name: 'a' * 151 } })

      expect(response).to have_http_status(:unprocessable_content)
      expect(body['details']).to include(include('field' => 'translations.uk.name', 'error' => 'too_long'))
    end

    it 'keeps the flat params working' do
      request_creation(name: 'Flat', description: 'Text')

      expect(response).to have_http_status(:created)
      expect(created.organization_translations.pluck(:locale, :name)).to eq([ %w[uk Flat] ])
    end
  end

  describe 'PUT /api/v1/organizations/:id' do
    def request_update(params, user: owner, query: '')
      put "/api/v1/organizations/#{organization.id}#{query}", params: { organization: params },
                                                              headers: auth_headers(user), as: :json
    end

    it 'updates both languages and returns the details' do
      request_update({ translations: { uk: { name: 'Нова' }, en: { name: 'New', description: 'About' } } })

      expect(response).to have_http_status(:ok)
      expect(body['message']).to be_present
      expect(body.dig('organization', 'id')).to eq(organization.id)
      expect(body.dig('data', 'translations')).to eq(
        'uk' => { 'name' => 'Нова', 'description' => 'Опис' }, 'en' => { 'name' => 'New', 'description' => 'About' }
      )
    end

    it 'skips a blank English block and removes an existing one' do
      blank = { translations: { en: { name: '', description: '' } } }
      request_update(blank)
      expect(response).to have_http_status(:ok)
      expect(translation('en')).to be_nil

      organization.organization_translations.create!(locale: 'en', name: 'Sun')
      request_update(blank)
      expect(response).to have_http_status(:ok)
      expect(body.dig('data', 'translations', 'en')).to be_nil
      expect(translation('en')).to be_nil
    end

    it 'adds Ukrainian and removes English in one request when only English exists' do
      translation('uk').destroy!
      organization.organization_translations.create!(locale: 'en', name: 'Sun')

      request_update({ translations: { uk: { name: 'Сонце' }, en: { name: '', description: '' } } })

      expect(response).to have_http_status(:ok)
      expect(organization.organization_translations.reload.pluck(:locale, :name)).to eq([ %w[uk Сонце] ])
    end

    it 'does not require a translation in the request locale for other changes' do
      request_update({ city: 'Lviv' }, query: '?locale=en')

      expect(response).to have_http_status(:ok)
      expect(translation('en')).to be_nil
    end

    it 'keeps the flat params working' do
      request_update({ name: 'Flat', description: 'Text' })

      expect(translation('uk')).to have_attributes(name: 'Flat', description: 'Text')
    end

    it 'clears optional fields sent as empty strings' do
      organization.update!(phone: '1', website: 'https://a.test', address: 'b', city: 'c')

      request_update({ phone: '', website: '', address: '', city: '' })

      expect(body['data']).to include('phone' => nil, 'website' => nil, 'address' => nil, 'city' => nil)
    end

    it 'changes nothing when one translation is invalid' do
      request_update({ city: 'Lviv', translations: { uk: { name: '' }, en: { name: 'New' } } })

      expect(response).to have_http_status(:unprocessable_content)
      expect(body['details']).to contain_exactly(include('field' => 'translations.uk.name'))
      expect(organization.reload.city).not_to eq('Lviv')
      expect(translation('en')).to be_nil
    end

    it 'rejects a blocked organization' do
      user = owner
      block!

      request_update({ city: 'Lviv' }, user: user)

      expect(response).to have_http_status(:unprocessable_content)
      expect(body['details']).to contain_exactly(include('field' => 'base'))
    end

    it 'forbids a manager and answers 404 for a deleted organization' do
      request_update({ city: 'Lviv' }, user: manager)
      expect(response).to have_http_status(:forbidden)

      user = owner
      organization.update!(deleted_at: Time.current)
      request_update({ city: 'Lviv' }, user: user)
      expect(response).to have_http_status(:not_found)
    end
  end

  describe 'malformed translations' do
    it 'answers 422 for arrays and scalars on create and update' do
      [ [ { uk: { name: 'X' } } ], { uk: [ { name: 'X' } ] }, { en: [ { name: 'X' } ] },
        'bad', { uk: 'bad' }, { en: 1 } ].each do |translations|
        put "/api/v1/organizations/#{organization.id}", params: { organization: { translations: translations } },
                                                        headers: auth_headers(owner), as: :json
        expect(response).to have_http_status(:unprocessable_content)

        post '/api/v1/organizations', params: { organization: { contact_email: 'a@example.com',
                                                                translations: translations } },
                                      headers: auth_headers(stranger), as: :json
        expect(response).to have_http_status(:unprocessable_content)
      end
    end
  end

  describe 'logo change notifications' do
    before { organization.update!(status: 'approved') }

    it 'notifies subscribers on upload and on removal, but not when there is nothing to remove' do
      notify = have_enqueued_job(Subscriptions::NotifyJob).with('organization_updated', organization.id, anything)
      remove = -> { delete "/api/v1/organizations/#{organization.id}/logo", headers: auth_headers(owner) }

      expect { put_logo(owner, upload(png)) }.to notify
      expect { remove.call }.to notify
      organization.reload
      expect { remove.call }.not_to have_enqueued_job(Subscriptions::NotifyJob)
    end
  end

  describe 'PUT /api/v1/organizations/:id/logo' do
    it 'attaches the logo and exposes it in every response' do
      put_logo(owner, upload(png))

      expect(response).to have_http_status(:ok)
      url = body.dig('data', 'logo_url')
      expect(url).to start_with('/rails/active_storage/')
      expect(organization.reload.logo).to be_attached

      get '/api/v1/organizations/my', headers: auth_headers(owner)
      expect(response.parsed_body.dig('data', 0, 'organization', 'logo_url')).to eq(url)

      get "/api/v1/public/organizations/#{organization.slug}"
      expect(response.parsed_body.dig('organization', 'logo_url')).to eq(url)
    end

    it 'detects the type from the content' do
      put_logo(owner, upload(png, filename: 'photo.jpg', type: 'image/jpeg'))

      expect(organization.reload.logo.content_type).to eq('image/png')
    end

    it 'accepts JPEG and WEBP' do
      [ "\xFF\xD8\xFF\xE0\x00\x10JFIF\x00".b, "RIFF\x1A\x00\x00\x00WEBPVP8 ".b ].each do |content|
        put_logo(owner, upload(content))

        expect(response).to have_http_status(:ok)
      end
    end

    it 'rejects a file that only claims to be an image' do
      put_logo(owner, upload('<svg onload=alert(1)></svg>'))

      expect(response).to have_http_status(:unprocessable_content)
      expect(body['code']).to eq('VALIDATION_ERROR')
      expect(body['details']).to contain_exactly(include('field' => 'logo', 'error' => be_present))
      expect(organization.reload.logo).not_to be_attached
    end

    it 'rejects a file over 5 MB' do
      put_logo(owner, upload(png + ("0" * 5.megabytes)))

      expect(response).to have_http_status(:unprocessable_content)
      expect(body.dig('details', 0, 'field')).to eq('logo')
    end

    it 'rejects a missing file' do
      put "/api/v1/organizations/#{organization.id}/logo", headers: auth_headers(owner)

      expect(response).to have_http_status(:unprocessable_content)
      expect(body.dig('details', 0, 'field')).to eq('logo')
    end

    it 'is for the owner only' do
      [ manager, stranger ].each do |user|
        put_logo(user, upload(png))

        expect(response).to have_http_status(:forbidden)
      end
    end

    it 'requires authentication' do
      put "/api/v1/organizations/#{organization.id}/logo", params: { logo: upload(png) }

      expect(response).to have_http_status(:unauthorized)
    end

    it 'rejects a blocked organization' do
      user = owner
      block!

      put_logo(user, upload(png))

      expect(response).to have_http_status(:unprocessable_content)
      expect(organization.reload.logo).not_to be_attached
    end

    it 'answers 404 for a missing organization' do
      put_logo(owner, upload(png), target: Organization.new(id: 0))

      expect(response).to have_http_status(:not_found)
    end
  end

  describe 'DELETE /api/v1/organizations/:id/logo' do
    def delete_logo(user)
      delete "/api/v1/organizations/#{organization.id}/logo", headers: auth_headers(user)
    end

    before { put_logo(owner, upload(png)) }

    it 'removes the logo and falls back to the column' do
      organization.update!(logo_url: 'https://cdn.test/old.png')

      delete_logo(owner)

      expect(response).to have_http_status(:ok)
      expect(body.dig('data', 'logo_url')).to eq('https://cdn.test/old.png')
      expect(organization.reload.logo).not_to be_attached
    end

    it 'is for the owner only' do
      [ manager, stranger ].each do |user|
        delete_logo(user)

        expect(response).to have_http_status(:forbidden)
      end
      expect(organization.reload.logo).to be_attached
    end

    it 'requires authentication' do
      delete "/api/v1/organizations/#{organization.id}/logo"

      expect(response).to have_http_status(:unauthorized)
    end

    it 'rejects a blocked organization' do
      block!

      delete_logo(owner)

      expect(response).to have_http_status(:unprocessable_content)
      expect(organization.reload.logo).to be_attached
    end

    it 'answers 404 for a deleted organization' do
      organization.update!(deleted_at: Time.current)

      delete_logo(owner)

      expect(response).to have_http_status(:not_found)
    end
  end

  describe 'public cache' do
    def public_logo_url
      get "/api/v1/public/organizations/#{organization.slug}"
      response.parsed_body.dig('organization', 'logo_url')
    end

    before { Rails.cache.clear }

    it 'detaches and busts the cache in the request, before the purge job runs' do
      put_logo(owner, upload(png))
      allow(Caching::Invalidator).to receive(:organization_changed!)

      delete "/api/v1/organizations/#{organization.id}/logo", headers: auth_headers(owner)

      expect(body.dig('data', 'logo_url')).to be_nil
      expect(ActiveStorage::Attachment.where(record: organization, name: 'logo')).to be_empty
      expect(Caching::Invalidator).to have_received(:organization_changed!).with(organization.slug).at_least(:once)
    end

    it 'busts the cache when the logo is attached' do
      user = owner
      allow(Caching::Invalidator).to receive(:organization_changed!)

      put_logo(user, upload(png))

      expect(Caching::Invalidator).to have_received(:organization_changed!).with(organization.slug).at_least(:once)
    end

    it 'is busted when the logo is attached and removed' do
      expect(public_logo_url).to be_nil

      put_logo(owner, upload(png))
      expect(public_logo_url).to be_present

      delete "/api/v1/organizations/#{organization.id}/logo", headers: auth_headers(owner)
      expect(public_logo_url).to be_nil
    end
  end
end
