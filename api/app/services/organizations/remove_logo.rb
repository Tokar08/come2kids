# frozen_string_literal: true

module Organizations
  # Removes the attached logo; a no-op when there is none. The legacy logo_url column is left as it is.
  class RemoveLogo
    include Dry::Monads[:result]

    def self.call(organization:)
      return Dry::Monads::Failure(:organization_blocked) if organization.blocked?

      organization.logo.purge_later if organization.logo.attached?
      Dry::Monads::Success(organization)
    end
  end
end
