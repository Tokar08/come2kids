# frozen_string_literal: true

module Api
  module V1
    module Organizations
      class LogosController < ApplicationController
        include OrganizationResponses

        before_action :authenticate_user!
        before_action :set_organization

        def update
          authorize @organization, :update_logo?
          result = ::Organizations::UploadLogo.call(organization: @organization, upload: params[:logo])
          respond(result, action: 'organization.logo_update')
        end

        def destroy
          authorize @organization, :destroy_logo?
          result = ::Organizations::RemoveLogo.call(organization: @organization)
          respond(result, action: 'organization.logo_delete')
        end

        private

        def set_organization
          @organization = find_organization(params[:organization_id])
        end

        def respond(result, action:)
          return handle_failure(result.failure) if result.failure?

          log_activity(action: action, result: 'success', entity: @organization)
          render json: { data: organization_details(@organization) }
        end
      end
    end
  end
end
