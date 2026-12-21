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
  reviews_count?: number
  published_events_count?: number
}

export interface EventTicketType {
  id: number
  name: string
  price: number
  quantity: number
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

interface RawTicketType {
  id: number
  name: string
  price: number
  quantity?: number
  remaining_quantity?: number
  total_quantity?: number
  sold_quantity?: number
  sale_end_at?: string | null
}

function normalizeTicketType(raw: RawTicketType): EventTicketType {
  const quantity = raw.quantity ?? raw.total_quantity ?? 0
  const remaining = raw.remaining_quantity ?? Math.max(0, quantity - (raw.sold_quantity ?? 0))
  return {
    id: raw.id,
    name: raw.name,
    price: raw.price,
    quantity,
    remaining_quantity: remaining,
    sale_end_at: raw.sale_end_at ?? null,
  }
}

function normalizeEvent(raw: Record<string, unknown>): EventDetails {
  const base = raw as unknown as EventDetails & {
    banner_url?: string | null
    ticket_types?: RawTicketType[]
  }
  const images = base.images ?? (base.banner_url ? [{ id: 1, url: base.banner_url }] : [])
  return {
    ...base,
    images,
    ticket_types: (base.ticket_types ?? []).map(normalizeTicketType),
  }
}

function unwrap<T>(response: unknown): T {
  const wrapped = (response as { data?: T } | null)?.data
  return (wrapped ?? response) as T
}

function pageOf<T>(
  response: unknown,
  page: number,
  pageSize: number,
): { data: T[]; pagination: Pagination } {
  if (Array.isArray(response)) {
    return {
      data: response as T[],
      pagination: { page, pageSize, totalCount: response.length, totalPages: 1 },
    }
  }
  const payload = response as { data?: T[]; pagination?: Pagination }
  const data = payload.data ?? []
  return {
    data,
    pagination: payload.pagination ?? { page, pageSize, totalCount: data.length, totalPages: 1 },
  }
}

export async function fetchEvent(
  id: string,
  signal?: AbortSignal,
): Promise<{ data: EventDetails }> {
  const response = await apiRequest<unknown>(`/api/v1/events/${id}`, { signal })
  return { data: normalizeEvent(unwrap<Record<string, unknown>>(response)) }
}

function authorNameOf(raw: Record<string, unknown>): string {
  const direct = raw.author_name ?? raw.user_name ?? raw.name
  if (typeof direct === 'string' && direct.trim()) return direct
  const nested = (raw.author ?? raw.user ?? raw.account) as
    | { name?: string | null; full_name?: string | null; email?: string | null }
    | string
    | null
    | undefined
  if (typeof nested === 'string' && nested.trim()) return nested
  if (nested && typeof nested === 'object') {
    const n = nested.name ?? nested.full_name ?? nested.email
    if (typeof n === 'string' && n.trim()) return n
  }
  return 'Anonymous'
}

function normalizeReview(raw: Record<string, unknown>): EventReview {
  return {
    id: Number(raw.id ?? 0),
    author_name: authorNameOf(raw),
    rating: Number(raw.rating ?? raw.stars ?? 0),
    text: String(raw.text ?? raw.body ?? raw.comment ?? ''),
    created_at: String(raw.created_at ?? raw.inserted_at ?? new Date().toISOString()),
  }
}

function normalizeQuestion(raw: Record<string, unknown>): EventQuestion {
  const answerRaw = (raw.answer ?? (Array.isArray(raw.answers) ? raw.answers[0] : null)) as Record<
    string,
    unknown
  > | null
  return {
    id: Number(raw.id ?? 0),
    author_name: authorNameOf(raw),
    text: String(raw.text ?? raw.body ?? raw.question ?? ''),
    created_at: String(raw.created_at ?? raw.inserted_at ?? new Date().toISOString()),
    answer: answerRaw
      ? {
          text: String(answerRaw.text ?? answerRaw.body ?? ''),
          created_at: String(
            answerRaw.created_at ?? answerRaw.inserted_at ?? new Date().toISOString(),
          ),
        }
      : null,
  }
}
export async function fetchReviews(
  eventId: number,
  page: number,
  signal?: AbortSignal,
): Promise<ReviewsPage> {
  const response = await apiRequest<unknown>(`/api/v1/events/${eventId}/reviews`, {
    params: { page, pageSize: REVIEWS_PAGE_SIZE },
    signal,
  })
  const pageData = pageOf<Record<string, unknown>>(response, page, REVIEWS_PAGE_SIZE)
  return { data: pageData.data.map(normalizeReview), pagination: pageData.pagination }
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

export async function fetchQuestions(
  eventId: number,
  page: number,
  signal?: AbortSignal,
): Promise<QuestionsPage> {
  const response = await apiRequest<unknown>(`/api/v1/events/${eventId}/questions`, {
    params: { page, pageSize: QUESTIONS_PAGE_SIZE },
    signal,
  })
  const pageData = pageOf<Record<string, unknown>>(response, page, QUESTIONS_PAGE_SIZE)
  return { data: pageData.data.map(normalizeQuestion), pagination: pageData.pagination }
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

export async function fetchSubscriptions(
  targetType: SubscriptionTarget,
  signal?: AbortSignal,
): Promise<SubscriptionsPage> {
  const response = await apiRequest<unknown>('/api/v1/subscriptions/my', {
    params: { target_type: targetType, pageSize: 100 },
    signal,
  })
  return pageOf<EventSubscription>(response, 1, 100)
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
