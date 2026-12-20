import type { TicketStatus } from '@/types'

import { Badge, type BadgeProps, type BadgeTone } from './badge'

export type EventStatus =
  'draft' | 'under_review' | 'published' | 'rejected' | 'cancelled' | 'cancelled_by_organizer'
export type EventRevisionStatus = 'under_review' | 'approved' | 'rejected' | 'withdrawn'
export type OrganizationStatus = 'pending_approval' | 'approved' | 'rejected' | 'blocked'
export type OrderStatus = 'pending' | 'paid' | 'cancelled' | 'expired'
export type AppealStatus = 'open' | 'accepted' | 'rejected'
/** Questions have no status enum in the API; `hidden` stands for `is_hidden: true`. */
export type QuestionStatus = 'hidden'

/** Status union per domain. Ticket reuses `TicketStatus` from `@/types`. */
export interface StatusByDomain {
  event: EventStatus
  eventRevision: EventRevisionStatus
  organization: OrganizationStatus
  order: OrderStatus
  ticket: TicketStatus
  appeal: AppealStatus
  question: QuestionStatus
}

export type StatusDomain = keyof StatusByDomain

interface StatusMeta {
  tone: BadgeTone
  label: string
}

type StatusMap = { [D in StatusDomain]: Record<StatusByDomain[D], StatusMeta> }

// Figma 02 Components, "API status mapping" table.
// TODO(i18n): labels are temporary Ukrainian strings; they will become
// t('status:<domain>.<status>') once the `status` i18n namespace lands.
const STATUS_MAP: StatusMap = {
  event: {
    draft: { tone: 'neutral', label: 'Чернетка' },
    under_review: { tone: 'accent', label: 'На модерації' },
    published: { tone: 'success', label: 'Опубліковано' },
    rejected: { tone: 'danger', label: 'Відхилено' },
    cancelled: { tone: 'neutral', label: 'Скасовано' },
    cancelled_by_organizer: { tone: 'danger', label: 'Скасовано організатором' },
  },
  eventRevision: {
    under_review: { tone: 'accent', label: 'Зміни на модерації' },
    approved: { tone: 'success', label: 'Зміни схвалено' },
    rejected: { tone: 'danger', label: 'Зміни відхилено' },
    withdrawn: { tone: 'neutral', label: 'Відкликано' },
  },
  organization: {
    pending_approval: { tone: 'accent', label: 'Очікує схвалення' },
    approved: { tone: 'success', label: 'Схвалено' },
    rejected: { tone: 'danger', label: 'Відхилено' },
    blocked: { tone: 'danger', label: 'Заблоковано' },
  },
  order: {
    pending: { tone: 'accent', label: 'Очікує оплати' },
    paid: { tone: 'success', label: 'Оплачено' },
    cancelled: { tone: 'neutral', label: 'Скасовано' },
    expired: { tone: 'neutral', label: 'Час вийшов' },
  },
  ticket: {
    valid: { tone: 'success', label: 'Дійсний' },
    used: { tone: 'neutral', label: 'Використано' },
    cancelled: { tone: 'danger', label: 'Скасовано' },
  },
  appeal: {
    open: { tone: 'brand', label: 'Розглядається' },
    accepted: { tone: 'success', label: 'Прийнято' },
    rejected: { tone: 'danger', label: 'Відхилено' },
  },
  question: {
    hidden: { tone: 'neutral', label: 'Приховано' },
  },
}

/**
 * API data can drift ahead of this map (new domain or status). Unknown pairs
 * fall back to a neutral badge showing the raw status instead of throwing.
 * `Object.hasOwn` keeps prototype keys such as "toString" out of the lookup.
 */
function getStatusMeta<D extends StatusDomain>(domain: D, status: StatusByDomain[D]): StatusMeta {
  const domainMap: Record<string, StatusMeta> | undefined = Object.hasOwn(STATUS_MAP, domain)
    ? STATUS_MAP[domain]
    : undefined
  if (domainMap && Object.hasOwn(domainMap, status)) return domainMap[status]
  return { tone: 'neutral', label: String(status) }
}

/**
 * `status` is typed by `domain`, so `<StatusBadge domain="ticket" status="paid" />`
 * does not compile. Tone and label come from `STATUS_MAP`; all other `Badge`
 * props (except `tone` and `children`) pass through.
 */
export type StatusBadgeProps<D extends StatusDomain = StatusDomain> = Omit<
  BadgeProps,
  'tone' | 'children'
> & {
  domain: D
  status: StatusByDomain[D]
}

export function StatusBadge<D extends StatusDomain>({
  domain,
  status,
  ...props
}: StatusBadgeProps<D>) {
  const { tone, label } = getStatusMeta(domain, status)

  return (
    <Badge tone={tone} {...props}>
      {label}
    </Badge>
  )
}
