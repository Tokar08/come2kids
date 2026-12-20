import type { Pagination } from './api'

/** Collection envelope returned by every index endpoint. */
export interface Paginated<T> {
  data: T[]
  pagination: Pagination
}

/** Single-resource envelope returned by show and decision endpoints. */
export interface Envelope<T> {
  data: T
}

/** `ModerationFields.user_summary` on the API. */
export interface UserSummary {
  id: number
  email: string
  first_name: string | null
  last_name: string | null
}

export type OrganizationStatus = 'pending_approval' | 'approved' | 'rejected' | 'blocked'
export type EventStatus =
  'draft' | 'under_review' | 'published' | 'rejected' | 'cancelled' | 'cancelled_by_organizer'
export type RevisionStatus = 'under_review' | 'approved' | 'rejected' | 'withdrawn'
export type AppealStatus = 'open' | 'accepted' | 'rejected'

export interface Translation {
  locale: string
  name?: string
  title?: string
  description: string | null
}

/** `Api::ModerationOrganizationBlueprint`. */
export interface ModerationOrganization {
  id: number
  slug: string
  name: string
  status: OrganizationStatus
  contact_email: string | null
  phone: string | null
  website: string | null
  address: string | null
  city: string | null
  logo_url: string | null
  rejection_reason: string | null
  block_reason: string | null
  translations: Translation[]
  owner: UserSummary | null
  created_at: string
  updated_at: string
}

/** `Api::ModerationEventBlueprint`. */
export interface ModerationEvent {
  id: number
  title: string
  status: EventStatus
  category_id: number | null
  location_type: string | null
  address: string | null
  city: string | null
  online_url: string | null
  banner_url: string | null
  rejection_reason: string | null
  translations: Translation[]
  organization: { id: number; slug: string; name: string; status: OrganizationStatus }
  created_by: UserSummary | null
  start_at: string | null
  end_at: string | null
  submitted_at: string | null
  created_at: string
}

export interface RevisionChange {
  field: string
  old: unknown
  new: unknown
}

/** `Api::ModerationEventRevisionBlueprint`. */
export interface ModerationRevision {
  id: number
  event_id: number
  status: RevisionStatus
  rejection_reason: string | null
  event: {
    id: number
    title: string
    status: EventStatus
    organization: { id: number; slug: string; name: string }
  }
  submitted_by: UserSummary | null
  changes: RevisionChange[] | null
  created_at: string
}

export interface AppealTarget {
  id: number
  blocked: boolean
  block_reason: string | null
  blocked_at: string | null
  /** Organization targets only. */
  name?: string
  slug?: string
  status?: OrganizationStatus
  /** User targets only. */
  email?: string
  first_name?: string | null
  last_name?: string | null
}

/** `Api::AppealBlueprint`, moderator view. */
export interface ModerationAppeal {
  id: number
  target_type: 'User' | 'Organization'
  target_id: number
  status: AppealStatus
  message: string
  decision_reason: string | null
  submitted_by: UserSummary | null
  target: AppealTarget
  created_at: string
}

/** `Api::ModerationLogBlueprint`. */
export interface ModerationLog {
  id: number
  entity_type: string
  entity_id: number
  moderator_id: number
  decision: string
  reason: string | null
  created_at: string
}

/** `Api::ActivityLogBlueprint` (MongoDB, `GET moderation/activity-logs`). */
export interface ActivityLog {
  id: string
  user_id: number | null
  role: string | null
  action: string
  entity_type: string | null
  entity_id: number | string | null
  result: string
  ip: string | null
  user_agent: string | null
  request_id: string | null
  metadata: Record<string, unknown> | null
  timestamp: string
}

/** `Api::UserBlueprint` (question and answer authors). */
export interface QuestionAuthor {
  id: number
  first_name: string | null
  last_name: string | null
  platform_role: 'user' | 'moderator' | 'organizer'
  avatar_url: string | null
}

export interface Answer {
  id: number
  question_id: number
  text: string
  author: QuestionAuthor
  created_at: string
}

/** `Api::QuestionBlueprint`. */
export interface Question {
  id: number
  target_type: 'Platform' | 'Event' | 'Organization'
  target_id: number | null
  text: string
  is_hidden: boolean
  author: QuestionAuthor
  answers: Answer[]
  created_at: string
}

/** `Api::OrganizationReviewBlueprint`. */
export interface OrganizationReview {
  id: number
  organization_id: number
  user_id: number
  rating: number
  text: string | null
  author: { id: number; first_name: string | null; last_name: string | null }
  created_at: string
}
