# frozen_string_literal: true

module Api
  module V1
    class OrganizationsController < ApplicationController
      include OrganizationResponses

      before_action :authenticate_user!
      before_action :set_organization, only: %i[show update]
      before_action :validate_translations_shape, only: %i[create update]
      after_action :verify_authorized

      def my
        authorize Organization

        memberships = current_user.company_members
                                  .joins(:organization)
                                  .where(organizations: { deleted_at: nil }, role_id: [ Role::OWNER_ID, Role::MANAGER_ID ])
                                  .includes(:role, organization: [ :organization_translations,
                                                                   { logo_attachment: :blob } ])
                                  .order(:organization_id)
        render json: { data: Api::MyOrganizationBlueprint.render_as_hash(memberships) }
      end

      def show
        authorize @organization

        render json: { data: organization_details(@organization) }
      end

      def create
        authorize Organization

        result = ::Organizations::Create.call(
          user: current_user,
          name: organization_params[:name],
          description: organization_params[:description],
          contact_email: organization_params[:contact_email],
          translations: organization_params[:translations]&.to_h
        )

        case result
        when Dry::Monads::Success
          org = result.value!
          log_activity(action: 'organization.create', result: 'success', entity: org)
          App::Log.info(component: 'organizations', msg: 'organization_created', organization_id: org.id)
          render json: {
            message: I18n.t('organizations.requested'),
            organization: org.as_json(only: %i[id slug status contact_email])
          }, status: :created
        when Dry::Monads::Failure
          App::Log.warn(component: 'organizations', msg: 'organization_create_failed')
          handle_failure(result.failure)
        end
      end

      def update
        authorize @organization

        result = ::Organizations::Update.call(
          organization: @organization,
          user: current_user,
          name: organization_params[:name],
          description: organization_params[:description],
          contact_email: organization_params[:contact_email],
          phone: organization_params[:phone],
          website: organization_params[:website],
          address: organization_params[:address],
          city: organization_params[:city],
          translations: organization_params[:translations]&.to_h
        )

        case result
        when Dry::Monads::Success
          org = result.value!
          log_activity(action: 'organization.update', result: 'success', entity: org)
          App::Log.info(component: 'organizations', msg: 'organization_updated', organization_id: org.id)
          render json: {
            message: I18n.t('organizations.updated'),
            data: organization_details(org),
            organization: org.as_json(
              only: %i[id slug status contact_email phone website address city]
            )
          }, status: :ok
        when Dry::Monads::Failure
          App::Log.warn(component: 'organizations', msg: 'organization_update_failed', organization_id: @organization.id)
          handle_failure(result.failure)
        end
      end

      private

      def set_organization
        @organization = find_organization(params[:id])
      end

      # permit lets arrays through and drops scalars, and the services expect objects.
      def validate_translations_shape
        translations = params.require(:organization)[:translations]
        return if translations.nil?

        blocks = translations.respond_to?(:values) ? translations.values : [ translations ]
        return if blocks.all? { |block| block.nil? || block.respond_to?(:values) }

        handle_failure(I18n.t('errors.organizations.translations_invalid'))
      end

      def organization_params
        params.require(:organization).permit(
          :name, :description, :contact_email,
          :phone, :website, :address, :city,
          translations: { uk: %i[name description], en: %i[name description] }
        )
      end
    end
  end
end
