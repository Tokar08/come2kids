# frozen_string_literal: true

# Responses shared by the organization cabinet controllers.
module OrganizationResponses
  extend ActiveSupport::Concern

  private

  def find_organization(id)
    Organization.where(deleted_at: nil).find(id)
  end

  def organization_details(organization)
    organization.reload
    Api::OrganizationDetailsBlueprint.render_as_hash(organization, role: current_user.role_in(organization))
  end

  def handle_failure(error)
    if error == :already_owner
      render_error(code: 'ALREADY_OWNER', message: I18n.t('errors.organizations.already_owner'),
                   status: :unprocessable_content)
    else
      render_error(code: 'VALIDATION_ERROR', message: I18n.t('api_errors.validation_error'),
                   details: failure_details(error), status: :unprocessable_content)
    end
  end

  def failure_details(error)
    case error
    when :organization_blocked
      [ { field: 'base', error: I18n.t('errors.organizations.blocked') } ]
    when ActiveModel::Errors
      error.map { |e| { field: e.attribute, error: e.type, message: e.message } }
    when Hash, String
      [ { field: 'base', error: error.to_s } ]
    else
      [ { field: 'base', error: I18n.t('api_errors.validation_error') } ]
    end
  end
end
