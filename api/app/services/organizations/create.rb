# frozen_string_literal: true

module Organizations
  class Create
    include Dry::Monads[:result]

    def self.call(user:, name:, description:, contact_email:, translations: nil)
      new(user: user, name: name, description: description, contact_email: contact_email,
          translations: translations).call
    end

    def initialize(user:, name:, description:, contact_email:, translations: nil)
      @user = user
      @name = name.to_s.strip
      @description = description.to_s.strip
      @contact_email = contact_email.to_s.strip
      @translations = (translations || {}).to_h.to_h do |locale, values|
        [ locale.to_s, values.to_h.symbolize_keys.transform_values { |value| value.to_s.strip } ]
      end
    end

    def call
      return Failure(:already_owner) if user_already_owner?

      inputs = translation_inputs
      organization = Organization.new(
        slug: generate_slug(inputs),
        contact_email: @contact_email,
        status: 'pending_approval'
      )
      records = inputs.map do |locale, values|
        organization.organization_translations.build(
          locale: locale,
          name: values[:name].to_s,
          description: values[:description].to_s
        )
      end

      errors = TranslationErrors.collect(organization, records, nested_locales: nested_locales)
      if errors.any?
        Rails.logger.info("VALIDATION FAILED. Errors: #{errors.full_messages}")
        return Failure(errors)
      end

      Organization.transaction do
        organization.save!
        assign_owner_role(organization)
      end
      Success(organization)
    rescue ActiveRecord::RecordInvalid => e
      Failure(e.record.errors)
    end

    private

    # The flat params belong to the request locale; `translations` overrides them. Ukrainian is required when
    # `translations` is sent, and a completely blank English block is skipped.
    def translation_inputs
      current = I18n.locale.to_s
      inputs = {}
      flat = { name: @name, description: @description }.compact_blank
      inputs[current] = flat if flat.any?
      @translations.each { |locale, values| inputs[locale] = inputs.fetch(locale, {}).merge(values) }
      inputs.delete('en') if @translations.key?('en') && inputs['en'].values.all?(&:blank?)
      inputs[@translations.any? ? 'uk' : current] ||= {}
      inputs
    end

    # Locales whose errors are named translations.<locale>.<attribute>. A Ukrainian block that is required but
    # was neither sent nor filled from the flat params belongs to them too.
    def nested_locales
      locales = @translations.keys
      return locales if locales.empty? || (I18n.locale.to_s == 'uk' && @name.present?)

      locales | [ 'uk' ]
    end

    def generate_slug(inputs)
      name = inputs.dig('uk', :name).presence || inputs.dig(I18n.locale.to_s, :name)
      unique_slug(name.to_s.parameterize(locale: :uk).presence || SecureRandom.hex(4))
    end

    # The slug is not on the form, so a taken one gets a suffix instead of a validation error. The column is
    # citext, so the lookup ignores case.
    def unique_slug(base)
      candidates = [ base, *(2..9).map { |number| "#{base}-#{number}" } ]
      candidates.find { |slug| !Organization.exists?(slug: slug) } || "#{base}-#{SecureRandom.hex(4)}"
    end

    def user_already_owner?
      @user.company_members.joins(:role).exists?(roles: { key: 'owner' })
    end

    def assign_owner_role(organization)
      owner_role = Role.find_by(key: 'owner')
      raise 'Owner role not found! Please seed the database.' unless owner_role

      CompanyMember.create!(
        user: @user,
        organization: organization,
        role: owner_role
      )
    end
  end
end
