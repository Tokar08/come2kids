// web/src/types/api.ts
import type { components } from '@/api/generated/schema'

export type UserProfile = components['schemas']['user_profile']
export type EventMedia = components['schemas']['eventMedia']
export type EventMediaResponse = components['schemas']['eventMediaResponse']
export type EventMediaList = components['schemas']['eventMediaList']
export type EventImageOrder = components['schemas']['eventImageOrder']
export type DraftEventTranslation = components['schemas']['draftEventTranslation']
export type DraftTicketType = components['schemas']['draftTicketType']
export type DraftEvent = components['schemas']['draftEvent']
export type DraftEventRequest = components['schemas']['draftEventRequest']
export type ManagedEvent = components['schemas']['managedEvent']
export type ManagedEventResponse = components['schemas']['managedEventResponse']
export type EventRevision = components['schemas']['eventRevision']
export type EventRevisionResponse = components['schemas']['eventRevisionResponse']
export type ParticipantTicket = components['schemas']['participantTicket']
export type ParticipantPage = components['schemas']['participantPage']
export type Pagination = components['schemas']['pagination']

export interface ApiErrorDetail {
  field?: string
  message: string
}

export interface ApiError {
  code: string
  message: string
  details?: ApiErrorDetail[]
  errors?: string[]
  appeal_token?: string
  appeal_token_expires_in?: number
}

export type TicketStatus = 'valid' | 'used' | 'cancelled'
export type OrderStatus = 'pending' | 'paid' | 'cancelled' | 'expired'
export type SubscriptionTargetType = 'event' | 'organization'
