# frozen_string_literal: true

module Organizations
  # Shared by Create and Update: reports translation errors on the organization. Errors of a locale sent in
  # `translations` are named translations.<locale>.<attribute>; errors of the flat name/description params
  # keep the plain attribute name.
  module TranslationErrors
    def self.collect(organization, translations, nested_locales:)
      organization.valid?
      organization.errors.delete(:organization_translations)

      translations.each do |translation|
        next if translation.valid?

        translation.errors.each do |error|
          attribute = error.attribute
          attribute = :"translations.#{translation.locale}.#{attribute}" if nested_locales.include?(translation.locale)
          organization.errors.import(error, attribute: attribute)
        end
      end

      organization.errors
    end
  end
end
