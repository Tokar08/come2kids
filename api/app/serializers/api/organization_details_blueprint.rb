# frozen_string_literal: true

module Api
  # An organization as its owner or manager sees it in the cabinet. Pass the current user's `role:` when rendering.
  class OrganizationDetailsBlueprint < Blueprinter::Base
    identifier :id

    fields :slug, :status, :contact_email, :phone, :website, :address, :city,
           :rejection_reason, :block_reason, :reviews_count

    field(:logo_url) { |organization| Api::LogoUrl.for(organization) }
    field(:approved_at) { |organization| organization.approved_at&.iso8601 }
    field(:average_rating) { |organization| organization.average_rating&.to_f }

    field :translations do |organization|
      by_locale = organization.organization_translations.index_by(&:locale)
      OrganizationTranslation::LOCALES.to_h do |locale|
        [ locale.to_sym, by_locale[locale]&.then { |t| { name: t.name, description: t.description } } ]
      end
    end

    field(:role) { |_organization, options| options[:role] }
  end
end
