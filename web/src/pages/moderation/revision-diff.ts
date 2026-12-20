import type { RevisionChange } from '@/types'

/** One line of the S5.03 comparison drawer (Figma DiffRow 544:1250). */
export interface DiffLine {
  key: string
  field: string
  before: string
  after: string
}

export interface DiffLabels {
  /** Labels of top-level fields, e.g. `{ start_at: 'Початок' }`. */
  fields: Record<string, string>
  price: (ticket: string) => string
  quantity: (ticket: string) => string
  ticketName: (ticket: string) => string
  title: (locale: string) => string
  description: (locale: string) => string
  images: string
  empty: string
  formatDateTime: (iso: string) => string
  category: (id: number) => string | undefined
}

interface TicketType {
  id?: number
  name?: string
  price?: string | number
  total_quantity?: number
}

interface TranslationRow {
  locale?: string
  title?: string
  description?: string
}

const TIME_KEYS = new Set(['start_at', 'end_at'])

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : []
}

function money(value: unknown, empty: string) {
  if (value === null || value === undefined || value === '') return empty
  // Ticket prices are stored in minor units (kopiykas), as in components/cabinet/price.ts.
  const minor = Number(value)
  if (!Number.isFinite(minor)) return String(value)
  const amount = (minor / 100).toLocaleString('uk-UA', { maximumFractionDigits: 2 })
  return `${amount} ₴`
}

function text(value: unknown, empty: string) {
  if (value === null || value === undefined || value === '') return empty
  return String(value)
}

function ticketLines(change: RevisionChange, labels: DiffLabels): DiffLine[] {
  const before = asArray<TicketType>(change.old)
  const after = asArray<TicketType>(change.new)
  const lines: DiffLine[] = []
  const byId = new Map(before.map((ticket) => [ticket.id, ticket]))

  after.forEach((next, index) => {
    const prev = next.id === undefined ? undefined : byId.get(next.id)
    const name = next.name ?? prev?.name ?? `#${index + 1}`
    const key = `ticket-${next.id ?? `new-${index}`}`
    if (prev) byId.delete(next.id)

    if (prev?.name !== undefined && prev.name !== next.name) {
      lines.push({
        key: `${key}-name`,
        field: labels.ticketName(prev.name),
        before: text(prev.name, labels.empty),
        after: text(next.name, labels.empty),
      })
    }
    if (Number(prev?.price) !== Number(next.price)) {
      lines.push({
        key: `${key}-price`,
        field: labels.price(name),
        before: money(prev?.price, labels.empty),
        after: money(next.price, labels.empty),
      })
    }
    if (prev?.total_quantity !== next.total_quantity) {
      lines.push({
        key: `${key}-quantity`,
        field: labels.quantity(name),
        before: text(prev?.total_quantity, labels.empty),
        after: text(next.total_quantity, labels.empty),
      })
    }
  })

  // Ticket types removed by the revision.
  byId.forEach((prev, id) => {
    lines.push({
      key: `ticket-${id}-removed`,
      field: labels.price(prev.name ?? `#${id}`),
      before: money(prev.price, labels.empty),
      after: labels.empty,
    })
  })
  return lines
}

function translationLines(change: RevisionChange, labels: DiffLabels): DiffLine[] {
  const before = asArray<TranslationRow>(change.old)
  const after = asArray<TranslationRow>(change.new)
  const locales = new Set([...before, ...after].map((row) => row.locale ?? ''))
  const lines: DiffLine[] = []

  locales.forEach((locale) => {
    const prev = before.find((row) => row.locale === locale)
    const next = after.find((row) => row.locale === locale)
    if (prev?.title !== next?.title) {
      lines.push({
        key: `title-${locale}`,
        field: labels.title(locale),
        before: text(prev?.title, labels.empty),
        after: text(next?.title, labels.empty),
      })
    }
    if (prev?.description !== next?.description) {
      lines.push({
        key: `description-${locale}`,
        field: labels.description(locale),
        before: text(prev?.description, labels.empty),
        after: text(next?.description, labels.empty),
      })
    }
  })
  return lines
}

/**
 * Turns `changes` of a revision (`{ field, old, new }`, ticket types and translations as whole
 * arrays) into one human-readable line per changed value, as the Figma drawer shows them.
 */
export function revisionDiffLines(
  changes: readonly RevisionChange[],
  labels: DiffLabels,
): DiffLine[] {
  return changes.flatMap((change): DiffLine[] => {
    if (change.field === 'ticket_types') return ticketLines(change, labels)
    if (change.field === 'translations') return translationLines(change, labels)

    const field = labels.fields[change.field] ?? change.field
    if (change.field === 'images') {
      return [
        {
          key: 'images',
          field: labels.images,
          before: String(asArray(change.old).length),
          after: String(asArray(change.new).length),
        },
      ]
    }

    const format = (value: unknown) => {
      if (value === null || value === undefined || value === '') return labels.empty
      if (TIME_KEYS.has(change.field) && typeof value === 'string') {
        return labels.formatDateTime(value)
      }
      if (change.field === 'category_id' && typeof value === 'number') {
        return labels.category(value) ?? String(value)
      }
      return typeof value === 'object' ? JSON.stringify(value) : String(value)
    }

    return [
      {
        key: change.field,
        field,
        before: format(change.old),
        after: format(change.new),
      },
    ]
  })
}
