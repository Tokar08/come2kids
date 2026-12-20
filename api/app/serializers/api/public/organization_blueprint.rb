# frozen_string_literal: true

module Api
  module Public
    class OrganizationBlueprint < Blueprinter::Base
      identifier :id

      field :slug
      field :contact_email
      field :phone
      field :website
      field :address
      field :city
      field :reviews_count
      field :published_events_count
      field :locale do |_organization, _options|
        I18n.locale.to_s
      end

      field :average_rating do |organization, _options|
        organization.average_rating&.to_f
      end

      field :name do |organization, _options|
        organization.name(I18n.locale)
      end

      field :description do |organization, _options|
        translation = organization.organization_translations.find_by(locale: I18n.locale.to_s) ||
                      organization.organization_translations.find_by(locale: 'uk')
        translation&.description
      end

      field :logo_url do |organization, _options|
        Api::LogoUrl.for(organization)
      end
    end
  end
end
