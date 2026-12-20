# frozen_string_literal: true

module Organizations
  # FR-SUB-2: organization info is public as soon as it is saved, so subscribers of an approved
  # organization are told right away. The version keeps two separate edits from being deduplicated.
  class NotifySubscribers
    def self.call(organization)
      return unless organization.accepts_event_changes?

      Subscriptions::NotifyJob.perform_later('organization_updated', organization.id,
                                             'version' => Time.current.to_f.to_s)
    end
  end
end
