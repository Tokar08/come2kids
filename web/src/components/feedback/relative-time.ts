const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
]

/** «2 дні тому», «вчора», «щойно» — the time stamp of QuestionItem (518:561). */
export function relativeTime(iso: string, locale: string, now: Date = new Date()): string {
  const seconds = Math.round((new Date(iso).getTime() - now.getTime()) / 1000)
  const format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit)
  }
  return format.format(0, 'minute')
}

/** «АМ» from «Андрій Мельник». */
export function initialsOf(firstName: string | null, lastName: string | null): string {
  return (
    [firstName, lastName]
      .map((part) => part?.trim().charAt(0) ?? '')
      .join('')
      .toUpperCase() || '?'
  )
}
