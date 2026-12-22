import { useMutation } from '@tanstack/react-query'
import { apiRequest } from '@/services/api-client'

// TODO: Replace with ResponseOf<'/api/v1/organizations/{org_id}/events/{event_id}/check_ins', 'post'>
// once rswag specs describe the response body. Track: https://github.com/UA-5382-Ruby/come2kids/issues/109
export interface CheckInRequest {
  qr_token: string
}

export interface CheckInResponse {
  id: number
  status: 'used'
  used_at: string
  holder_name: string
  ticket_type_name: string | null
}

export function useCheckIn(organizationId: number, eventId: number) {
  return useMutation({
    mutationFn: (data: CheckInRequest) =>
      apiRequest<CheckInResponse>(
        `/api/v1/organizations/${organizationId}/events/${eventId}/check_ins`,
        {
          method: 'POST',
          data,
        },
      ),
  })
}
