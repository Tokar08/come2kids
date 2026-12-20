import type { moderation as moderationLocale } from '@/i18n/locales/uk/moderation'
import { ApiRequestError } from '@/services'
import type { UserSummary } from '@/types'

const DATE = new Intl.DateTimeFormat('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric' })
const DATE_TIME = new Intl.DateTimeFormat('uk-UA', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

const SHORT_DATE_TIME = new Intl.DateTimeFormat('uk-UA', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

/** 14.12, 11:00 — values in the S5.03 comparison. */
export function formatShortDateTime(value: string | null | undefined): string {
  return value ? SHORT_DATE_TIME.format(new Date(value)) : '—'
}

/** 05.12.2026 — the date format of every moderation table. */
export function formatDate(value: string | null | undefined): string {
  return value ? DATE.format(new Date(value)) : '—'
}

/** 05.12.2026, 16:40 */
export function formatDateTime(value: string | null | undefined): string {
  return value ? DATE_TIME.format(new Date(value)) : '—'
}

export function fullName(
  user: Pick<UserSummary, 'first_name' | 'last_name'> | null | undefined,
): string {
  if (!user) return '—'
  return [user.first_name, user.last_name].filter(Boolean).join(' ').trim() || '—'
}

/** "Олена Коваль · olena@gmail.com" */
export function nameWithEmail(user: UserSummary | null | undefined): string {
  if (!user) return '—'
  const name = fullName(user)
  return name === '—' ? user.email : `${name} · ${user.email}`
}

/** First validation message of a 422, for the reason field. */
export function reasonErrorOf(error: unknown): string | undefined {
  if (!(error instanceof ApiRequestError)) return undefined
  if (error.status !== 422) return undefined
  const reasonDetail = error.details?.find((detail) => detail.field === 'reason')
  return reasonDetail?.message ?? error.details?.[0]?.message ?? error.message
}

/** Message for an Alert; the API already localises `message` by Accept-Language. */
export function errorMessageOf(error: unknown, fallback: string): string {
  return error instanceof ApiRequestError && error.message ? error.message : fallback
}

/** i18n key of a status badge label, e.g. `badges.pending`. */
export type BadgeKey = `badges.${keyof typeof moderationLocale.badges}`

const EVENT_DATE = new Intl.DateTimeFormat('uk-UA', {
  weekday: 'short',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const EVENT_TIME = new Intl.DateTimeFormat('uk-UA', { hour: '2-digit', minute: '2-digit' })

/** «сб, 20 грудня 2026 · 11:00» — event date in the S5.02 drawer. */
export function formatEventDateTime(value: string | null | undefined): string {
  if (!value) return '—'
  const date = new Date(value)
  return `${EVENT_DATE.format(date).replace(/ р\.$/, '')} · ${EVENT_TIME.format(date)}`
}
