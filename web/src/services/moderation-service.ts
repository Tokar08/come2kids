import { apiRequest } from './api-client'
import type {
  ActivityLog,
  Envelope,
  ModerationAppeal,
  ModerationEvent,
  ModerationLog,
  ModerationOrganization,
  ModerationRevision,
  Paginated,
  Question,
} from '@/types'

/** Query values; empty strings and undefined are dropped so filters can be passed as-is. */
export type QueryParams = Record<string, string | number | undefined>

function clean(params: QueryParams = {}): Record<string, string | number> {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== ''),
  ) as Record<string, string | number>
}

function list<T>(path: string, params?: QueryParams) {
  return apiRequest<Paginated<T>>(path, { params: clean(params) })
}

function post<T>(path: string, reason?: string) {
  return apiRequest<Envelope<T>>(path, {
    method: 'POST',
    data: reason === undefined ? {} : { reason },
  })
}

export const moderationService = {
  organizations: (params?: QueryParams) =>
    list<ModerationOrganization>('/api/v1/moderation/organizations', params),
  approveOrganization: (id: number) =>
    post<ModerationOrganization>(`/api/v1/moderation/organizations/${id}/approve`),
  rejectOrganization: (id: number, reason: string) =>
    post<ModerationOrganization>(`/api/v1/moderation/organizations/${id}/reject`, reason),
  blockOrganization: (id: number, reason: string) =>
    post<ModerationOrganization>(`/api/v1/moderation/organizations/${id}/block`, reason),
  unblockOrganization: (id: number, reason?: string) =>
    post<ModerationOrganization>(`/api/v1/moderation/organizations/${id}/unblock`, reason),

  events: (params?: QueryParams) => list<ModerationEvent>('/api/v1/moderation/events', params),
  approveEvent: (id: number) => post<ModerationEvent>(`/api/v1/moderation/events/${id}/approve`),
  rejectEvent: (id: number, reason: string) =>
    post<ModerationEvent>(`/api/v1/moderation/events/${id}/reject`, reason),

  revisions: (params?: QueryParams) =>
    list<ModerationRevision>('/api/v1/moderation/event-revisions', params),
  approveRevision: (id: number) =>
    post<ModerationRevision>(`/api/v1/moderation/event-revisions/${id}/approve`),
  rejectRevision: (id: number, reason: string) =>
    post<ModerationRevision>(`/api/v1/moderation/event-revisions/${id}/reject`, reason),

  appeals: (params?: QueryParams) => list<ModerationAppeal>('/api/v1/moderation/appeals', params),
  acceptAppeal: (id: number, reason?: string) =>
    post<ModerationAppeal>(`/api/v1/moderation/appeals/${id}/accept`, reason),
  rejectAppeal: (id: number, reason: string) =>
    post<ModerationAppeal>(`/api/v1/moderation/appeals/${id}/reject`, reason),

  blockUser: (id: number, reason: string) => post(`/api/v1/moderation/users/${id}/block`, reason),
  unblockUser: (id: number, reason?: string) =>
    post(`/api/v1/moderation/users/${id}/unblock`, reason),

  questions: (params?: QueryParams) => list<Question>('/api/v1/moderation/questions', params),
  logs: (params?: QueryParams) => list<ModerationLog>('/api/v1/moderation/logs', params),
  activityLogs: (params?: QueryParams) =>
    list<ActivityLog>('/api/v1/moderation/activity-logs', params),
}

export const questionsService = {
  answer: (questionId: number, text: string) =>
    apiRequest<Envelope<unknown>>(`/api/v1/questions/${questionId}/answers`, {
      method: 'POST',
      data: { text },
    }),
  /** `PATCH`, not `PUT` as the screen map says: routes.rb declares `patch :hide`. */
  hide: (questionId: number) =>
    apiRequest<Envelope<Question>>(`/api/v1/questions/${questionId}/hide`, { method: 'PATCH' }),
  remove: (questionId: number) =>
    apiRequest<void>(`/api/v1/questions/${questionId}`, { method: 'DELETE' }),
}
