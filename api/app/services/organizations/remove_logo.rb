# frozen_string_literal: true

module Organizations
  # Removes the attached logo; a no-op when there is none. The legacy logo_url column is left as it is.
  class RemoveLogo
    include Dry::Monads[:result]

    def self.call(organization:)
      return Dry::Monads::Failure(:organization_blocked) if organization.blocked?

      if organization.logo.attached?
        organization.logo.purge_later
        NotifySubscribers.call(organization)
      end
      Dry::Monads::Success(organization)
    end
  end
end
