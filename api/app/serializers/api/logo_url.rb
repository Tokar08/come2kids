# frozen_string_literal: true

module Api
  # Public address of an organization logo: the attached file, otherwise the legacy logo_url column.
  module LogoUrl
    def self.for(organization)
      return organization.logo_url unless organization.logo.attached?

      Rails.application.routes.url_helpers.rails_blob_path(organization.logo, only_path: true)
    end
  end
end
