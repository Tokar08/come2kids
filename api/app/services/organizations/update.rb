# frozen_string_literal: true

module Organizations
  class Update
    include Dry::Monads[:result]

    ORGANIZATION_ATTRIBUTES = %i[
      contact_email
      phone
      website
      address
      city
    ].freeze

    # An empty string sent for one of these clears the column.
    OPTIONAL_ATTRIBUTES = %i[phone website address city].freeze

    def self.call(organization:, user:, **attrs)
      new(organization: organization, user: user, **attrs).call
    end

    def initialize(organization:, user:, **attrs)
      @organization = organization
      @user = user
      @attrs = attrs.compact
      @nested = @attrs.fetch(:translations, {}).to_h.to_h do |locale, values|
        [ locale.to_s, values.to_h.symbolize_keys.transform_values(&:to_s) ]
      end
    end

    def call
      return Failure(:organization_blocked) if @organization.blocked?

      assign_organization_attributes
      changed_translations, removed_translations = assign_translations

      errors = TranslationErrors.collect(@organization, changed_translations, nested_locales: @nested.keys)
      return Failure(errors) if errors.any?

      changed = @organization.changed? || changed_translations.any?(&:changed?) || removed_translations.any?
      Organization.transaction do
        @organization.save!
        changed_translations.each(&:save!)
        removed_translations.each { |translation| @organization.organization_translations.destroy(translation) }
      end
      notify_subscribers if changed
      Success(@organization)
    rescue ActiveRecord::RecordInvalid => e
      if e.record&.respond_to?(:errors)
        Failure(e.record.errors)
      else
        Failure({ base: e.message })
      end
    end

    private

    def assign_organization_attributes
      org_attrs = @attrs.slice(*ORGANIZATION_ATTRIBUTES)
      OPTIONAL_ATTRIBUTES.each { |key| org_attrs[key] = org_attrs[key].presence if org_attrs.key?(key) }
      @organization.assign_attributes(org_attrs) if org_attrs.any?
    end

    # Returns [translations to save, translations to delete]. A block whose name and description are both sent
    # blank removes the English translation (or is skipped when there is none), as long as Ukrainian remains.
    def assign_translations
      existing = @organization.organization_translations.to_a.index_by(&:locale)
      changed = []
      removed = []
      inputs = translation_inputs
      ukrainian_remains = existing.key?('uk') || inputs.key?('uk')

      inputs.each do |locale, values|
        translation = existing[locale]

        if locale == 'en' && blank_block?(values)
          next if translation.nil?

          if values.key?(:name) && values.key?(:description) && ukrainian_remains
            removed << translation
            next
          end
        end

        translation ||= @organization.organization_translations.build(locale: locale)
        translation.assign_attributes(values)
        changed << translation
      end

      [ changed, removed ]
    end

    # The flat params belong to the request locale; `translations` overrides them.
    def translation_inputs
      inputs = {}
      flat = @attrs.slice(:name, :description)
      inputs[I18n.locale.to_s] = flat if flat.any?
      @nested.each { |locale, values| inputs[locale] = inputs.fetch(locale, {}).merge(values) if values.any? }
      inputs
    end

    def blank_block?(values)
      @nested.key?('en') && values.values.all?(&:blank?)
    end

    # FR-SUB-2: organization info is public as soon as it is saved, so subscribers of an approved
    # organization are told right away. The version keeps two separate edits from being deduplicated.
    def notify_subscribers
      return unless @organization.accepts_event_changes?

      Subscriptions::NotifyJob.perform_later('organization_updated', @organization.id,
                                             'version' => Time.current.to_f.to_s)
    end
  end
end
