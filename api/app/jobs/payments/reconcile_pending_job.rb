# frozen_string_literal: true

module Payments
  class ReconcilePendingJob < ApplicationJob
    queue_as :default

    # Re-check invoices that are not terminal yet (missed / delayed webhooks).
    def perform
      Payment.where(status: %w[created processing]).find_each do |payment|
        order = payment.order
        next unless order.pending? || order.failed?

        remote = Monobank::ClientResolver.client.invoice_status(invoice_id: payment.invoice_id)
        ApplyStatus.call(
          payment: payment,
          remote_status: remote['status'],
          modified_at: parse_time(remote['modifiedDate']),
          err_code: remote['errCode'],
          failure_reason: remote['failureReason'],
          payload: remote
        )
      rescue Monobank::Client::Error => e
        Rails.logger.warn({ msg: 'monobank_reconcile_error', payment_id: payment.id, error: e.class.name }.to_json)
      end
    end

    private

    def parse_time(value)
      return if value.blank?

      Time.zone.parse(value.to_s)
    rescue ArgumentError, TypeError
      nil
    end
  end
end
