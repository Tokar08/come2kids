# frozen_string_literal: true

module Api
  # A membership of the current user together with a short view of its organization.
  class MyOrganizationBlueprint < Blueprinter::Base
    field(:role) { |membership| membership.role.key }

    field :organization do |membership|
      organization = membership.organization
      {
        id: organization.id,
        slug: organization.slug,
        status: organization.status,
        name: organization.name,
        logo_url: Api::LogoUrl.for(organization)
      }
    end
  end
end
