import { apiRequest } from '@/services'
import type { Pagination } from '@/types'

export interface EventCategory {
  id: number
  name: string
}

export interface EventImage {
  id: number
  url: string
}

export interface EventOrganization {
  id: number
  slug: string
  name: string
  address?: string | null
  city?: string | null
  metro?: string | null
  logo_url?: string | null
  average_rating?: number | null
  published_events_count?: number
}

export interface EventTicketType {
  id: number
  name: string
  price: number
  remaining_quantity: number
  sale_end_at?: string | null
}

export interface EventDetails {
  id: number
  title: string
  description?: string | null
  start_at: string
  end_at?: string | null
  time_zone?: string | null
  location_type?: 'offline' | 'online' | null
  address?: string | null
  city?: string | null
  metro?: string | null
  age_range?: string | null
  duration_minutes?: number | null
  category?: EventCategory | null
  images?: EventImage[]
  average_rating?: number | null
  reviews_count?: number
  organization: EventOrganization
  ticket_types: EventTicketType[]
}

export interface EventReview {
  id: number
  author_name: string
  rating: number
  text: string
  created_at: string
}

export interface EventQuestionAnswer {
  text: string
  created_at: string
}

export interface EventQuestion {
  id: number
  author_name: string
  text: string
  created_at: string
  answer?: EventQuestionAnswer | null
}

export interface EventReservation {
  id: number
}

export type SubscriptionTarget = 'event' | 'organization'

export interface EventSubscription {
  id: number
  target_type: SubscriptionTarget
  target_id: number
}

export interface ReviewsPage {
  data: EventReview[]
  pagination: Pagination
}

export interface QuestionsPage {
  data: EventQuestion[]
  pagination: Pagination
}

export interface SubscriptionsPage {
  data: EventSubscription[]
  pagination: Pagination
}

const REVIEWS_PAGE_SIZE = 5
const QUESTIONS_PAGE_SIZE = 5

export function fetchEvent(id: string, signal?: AbortSignal): Promise<{ data: EventDetails }> {
  return apiRequest<{ data: EventDetails }>(`/api/v1/events/${id}`, { signal })
}

export function fetchReviews(
  eventId: number,
  page: number,
  signal?: AbortSignal,
): Promise<ReviewsPage> {
  return apiRequest<ReviewsPage>(`/api/v1/events/${eventId}/reviews`, {
    params: { page, pageSize: REVIEWS_PAGE_SIZE },
    signal,
  })
}

export function createReview(
  eventId: number,
  payload: { rating: number; text: string },
): Promise<{ data: EventReview }> {
  return apiRequest<{ data: EventReview }>(`/api/v1/events/${eventId}/reviews`, {
    method: 'POST',
    data: payload,
  })
}

export function fetchQuestions(
  eventId: number,
  page: number,
  signal?: AbortSignal,
): Promise<QuestionsPage> {
  return apiRequest<QuestionsPage>(`/api/v1/events/${eventId}/questions`, {
    params: { page, pageSize: QUESTIONS_PAGE_SIZE },
    signal,
  })
}

export function createQuestion(eventId: number, text: string): Promise<{ data: EventQuestion }> {
  return apiRequest<{ data: EventQuestion }>(`/api/v1/events/${eventId}/questions`, {
    method: 'POST',
    data: { text },
  })
}

export function createReservation(
  eventId: number,
  payload: { ticket_type_id: number; quantity: number },
): Promise<{ data: EventReservation }> {
  return apiRequest<{ data: EventReservation }>(`/api/v1/events/${eventId}/reservations`, {
    method: 'POST',
    data: payload,
  })
}

export function fetchSubscriptions(
  targetType: SubscriptionTarget,
  signal?: AbortSignal,
): Promise<SubscriptionsPage> {
  return apiRequest<SubscriptionsPage>('/api/v1/subscriptions/my', {
    params: { target_type: targetType, pageSize: 100 },
    signal,
  })
}

export function createSubscription(
  targetType: SubscriptionTarget,
  targetId: number,
): Promise<{ data: EventSubscription }> {
  return apiRequest<{ data: EventSubscription }>('/api/v1/subscriptions', {
    method: 'POST',
    data: { target_type: targetType, target_id: targetId },
  })
}

export function deleteSubscription(id: number): Promise<void> {
  return apiRequest<void>(`/api/v1/subscriptions/${id}`, { method: 'DELETE' })
}

export interface EventListItem {
  id: number
  title: string | null
  time_zone?: string | null
  location_type?: 'offline' | 'online' | null
  address?: string | null
  city?: string | null
  online_url?: string | null
  banner_url?: string | null
  status?: string
  reviews_count?: number
  average_rating?: number | null
  start_at: string | null
  end_at?: string | null
  finished?: boolean
  category?: { id: number; slug?: string; name: string | null } | null
  organization: { id: number; slug?: string; name: string | null }
}

export interface EventsPage {
  data: EventListItem[]
  pagination: Pagination
}

export interface CategoryWithCount {
  id: number
  slug?: string
  name: string | null
  events_count?: number
}

export interface EventsQuery {
  page: number
  pageSize: number
  q?: string
  category_id?: number
  city?: string
  organization_id?: number
  date_from?: string
  date_to?: string
  location_type?: string
  sort?: 'date' | 'created'
  direction?: 'asc' | 'desc'
  locale?: string
}

export const CATALOG_PAGE_SIZE = 6

export function fetchEvents(query: EventsQuery, signal?: AbortSignal): Promise<EventsPage> {
  return apiRequest<EventsPage>('/api/v1/events', { params: query, signal })
}

export function fetchCategories(
  locale?: string,
  signal?: AbortSignal,
): Promise<{ data: CategoryWithCount[] }> {
  return apiRequest<{ data: CategoryWithCount[] }>('/api/v1/categories', {
    params: locale ? { locale } : undefined,
    signal,
  })
}
