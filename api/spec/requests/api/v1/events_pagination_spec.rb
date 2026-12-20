# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Events catalog pagination', type: :request do
  let(:organization) { create(:organization) }
  let(:category) { create(:category) }

  before { Rails.cache.clear }

  def publish_event(start_at)
    event = create(:event, organization: organization, category: category,
                           start_at: start_at, end_at: start_at + 2.hours)
    create(:event_translation, event: event)
    event
  end

  def fetch_page(page, page_size = 6)
    get '/api/v1/events', params: { page: page, pageSize: page_size, sort: 'date', direction: 'asc' }
    expect(response).to have_http_status(:ok)
    response.parsed_body
  end

  it 'returns exactly pageSize items per page with the remainder on the last page' do
    69.times { |i| publish_event((i + 1).days.from_now + i.hours) }

    first = fetch_page(1)
    second = fetch_page(2)
    last = fetch_page(12)

    expect(first['data'].size).to eq(6)
    expect(second['data'].size).to eq(6)
    expect(last['data'].size).to eq(3)
    expect(first['pagination']).to include(
      'page' => 1, 'pageSize' => 6, 'totalCount' => 69, 'totalPages' => 12
    )
  end

  it 'keeps start_at monotonic and never repeats rows across pages' do
    69.times { |i| publish_event((i + 1).days.from_now + i.hours) }

    ids = []
    starts = []
    (1..12).each do |page|
      body = fetch_page(page)
      ids.concat(body['data'].pluck('id'))
      starts.concat(body['data'].pluck('start_at'))
    end

    expect(ids.size).to eq(69)
    expect(ids.uniq.size).to eq(69)
    expect(starts).to eq(starts.sort)
  end

  it 'breaks start_at ties by id so adjacent pages do not overlap' do
    same_time = 3.days.from_now
    7.times { publish_event(same_time) }

    first = fetch_page(1)
    second = fetch_page(2)

    expect(first['data'].size).to eq(6)
    expect(second['data'].size).to eq(1)
    expect(first['data'].pluck('id')).to eq(first['data'].pluck('id').sort)
    expect(first['data'].pluck('id') & second['data'].pluck('id')).to be_empty
  end
end
