# frozen_string_literal: true

require 'swagger_helper'

# rswag keeps every documented response in one example group and requires `Authorization`.
# rubocop:disable RSpec/VariableName
RSpec.describe 'Api::V1::Organizations cabinet', type: :request do
  let(:organization) { create(:organization) }
  let(:owner) { create(:company_member, :owner, organization: organization).user }
  let(:Authorization) { "Bearer #{JwtService.encode(owner)}" }
  let(:id) { organization.id }

  before { organization.organization_translations.create!(locale: 'uk', name: 'Сонечко') }

  path '/api/v1/organizations/my' do
    get 'Organizations of the current user' do
      tags 'Organizations'
      security [ bearerAuth: [] ]
      produces 'application/json'

      response '200', 'memberships' do
        schema '$ref' => '#/components/schemas/myOrganizations'
        run_test!
      end

      response '401', 'unauthorized' do
        schema '$ref' => '#/components/schemas/error'
        let(:Authorization) { 'Bearer invalid' }
        run_test!
      end
    end
  end

  path '/api/v1/organizations/{id}' do
    get 'Organization details for its owner or manager' do
      tags 'Organizations'
      security [ bearerAuth: [] ]
      produces 'application/json'
      parameter name: :id, in: :path, schema: { type: :integer }

      response '200', 'details' do
        schema '$ref' => '#/components/schemas/organizationDetailsResponse'
        run_test!
      end

      response '401', 'unauthorized' do
        schema '$ref' => '#/components/schemas/error'
        let(:Authorization) { 'Bearer invalid' }
        run_test!
      end

      response '403', 'not a member' do
        schema '$ref' => '#/components/schemas/error'
        let(:Authorization) { "Bearer #{JwtService.encode(create(:user))}" }
        run_test!
      end

      response '404', 'missing or deleted' do
        schema '$ref' => '#/components/schemas/error'
        let(:id) { 0 }
        run_test!
      end
    end
  end

  path '/api/v1/organizations/{id}/logo' do
    put 'Upload the organization logo' do
      tags 'Organizations'
      description 'JPEG, PNG or WEBP (checked by content), at most 5 MB. Owner only.'
      security [ bearerAuth: [] ]
      consumes 'multipart/form-data'
      produces 'application/json'
      parameter name: :id, in: :path, schema: { type: :integer }
      parameter name: :logo, in: :formData, schema: { type: :string, format: :binary }

      let(:logo) do
        file = Tempfile.new([ 'logo', '.png' ], binmode: true)
        file.write(EventImageFixture::PNG_BYTES)
        file.rewind
        Rack::Test::UploadedFile.new(file.path, 'image/png', true)
      end

      response '200', 'logo stored' do
        schema '$ref' => '#/components/schemas/organizationDetailsResponse'
        run_test!
      end

      response '401', 'unauthorized' do
        schema '$ref' => '#/components/schemas/error'
        let(:Authorization) { 'Bearer invalid' }
        run_test!
      end

      response '403', 'not the owner' do
        schema '$ref' => '#/components/schemas/error'
        let(:Authorization) { "Bearer #{JwtService.encode(create(:user))}" }
        run_test!
      end

      response '404', 'missing or deleted' do
        schema '$ref' => '#/components/schemas/error'
        let(:id) { 0 }
        run_test!
      end

      response '422', 'invalid file or blocked organization' do
        schema '$ref' => '#/components/schemas/error'
        let(:logo) { nil }
        run_test!
      end
    end

    delete 'Remove the organization logo' do
      tags 'Organizations'
      security [ bearerAuth: [] ]
      produces 'application/json'
      parameter name: :id, in: :path, schema: { type: :integer }

      response '200', 'logo removed' do
        schema '$ref' => '#/components/schemas/organizationDetailsResponse'
        run_test!
      end

      response '401', 'unauthorized' do
        schema '$ref' => '#/components/schemas/error'
        let(:Authorization) { 'Bearer invalid' }
        run_test!
      end

      response '403', 'not the owner' do
        schema '$ref' => '#/components/schemas/error'
        let(:Authorization) { "Bearer #{JwtService.encode(create(:user))}" }
        run_test!
      end

      response '404', 'missing or deleted' do
        schema '$ref' => '#/components/schemas/error'
        let(:id) { 0 }
        run_test!
      end

      response '422', 'blocked organization' do
        schema '$ref' => '#/components/schemas/error'
        let(:organization) { create(:organization, :blocked) }
        run_test!
      end
    end
  end
end
# rubocop:enable RSpec/VariableName
