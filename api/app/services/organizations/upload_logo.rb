# frozen_string_literal: true

module Organizations
  # Attaches or replaces the organization logo. The type is detected from the file content, not from the
  # declared Content-Type or the file name.
  class UploadLogo
    include Dry::Monads[:result]

    CONTENT_TYPES = %w[image/jpeg image/png image/webp].freeze
    MAX_BYTE_SIZE = 5.megabytes

    def self.call(organization:, upload:)
      new(organization: organization, upload: upload).call
    end

    def initialize(organization:, upload:)
      @organization = organization
      @upload = upload
    end

    def call
      return Failure(:organization_blocked) if @organization.blocked?
      return invalid(I18n.t('errors.organizations.logo_missing')) unless @upload.respond_to?(:tempfile)
      return invalid(I18n.t('errors.organizations.logo_too_large')) if @upload.size > MAX_BYTE_SIZE

      content_type = Marcel::MimeType.for(@upload.tempfile)
      return invalid(I18n.t('errors.organizations.logo_invalid_type')) unless CONTENT_TYPES.include?(content_type)

      return Failure(@organization.errors) unless attach(content_type)

      NotifySubscribers.call(@organization)
      Success(@organization)
    end

    private

    def attach(content_type)
      @upload.tempfile.rewind
      @organization.logo.attach(
        io: @upload.tempfile,
        filename: @upload.original_filename.presence || 'logo',
        content_type: content_type,
        identify: false
      )
    end

    def invalid(message)
      @organization.errors.add(:logo, message)
      Failure(@organization.errors)
    end
  end
end
