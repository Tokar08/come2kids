import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import type { Pagination } from '@/types'
import { cn } from '@/utils'

export interface PaginationProps {
  pagination?: Pagination
  onPageChange?: (page: number) => void
  ariaLabel?: string
  firstLabel?: string
  previousLabel?: string
  nextLabel?: string
  lastLabel?: string
  pageLabel?: string
  page?: number
  totalPages?: number
  onChange?: (page: number) => void
  variant?: 'full' | 'compact'
}

type PageEntry = number | 'ellipsis-left' | 'ellipsis-right'

function buildEntries(page: number, pageCount: number): PageEntry[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1)
  }

  const entries: PageEntry[] = [1]
  const left = Math.max(2, page - 1)
  const right = Math.min(pageCount - 1, page + 1)
  if (left > 2) entries.push('ellipsis-left')
  for (let current = left; current <= right; current += 1) entries.push(current)
  if (right < pageCount - 1) entries.push('ellipsis-right')
  entries.push(pageCount)
  return entries
}

function getButtonClass(disabled: boolean, active = false, compact = false): string {
  return cn(
    'inline-flex h-9 w-9 items-center justify-center rounded-md text-sm font-semibold transition-colors focus-visible:shadow-focus-ring',
    disabled && 'cursor-not-allowed text-ink-400',
    !disabled &&
      !active &&
      !compact &&
      'cursor-pointer text-ink-900 hover:bg-brand-subtle hover:text-brand',
    !disabled && !active && compact && 'cursor-pointer text-brand hover:bg-brand-subtle',
    active && 'cursor-pointer bg-brand text-on-brand hover:bg-brand-hover',
  )
}

export function Pagination({
  pagination,
  onPageChange,
  ariaLabel = 'Пагінація',
  firstLabel = 'Перша',
  previousLabel = 'Попередня',
  nextLabel = 'Наступна',
  lastLabel = 'Остання',
  pageLabel = 'Сторінка',
  page: pageProp,
  totalPages: totalPagesProp,
  onChange,
  variant = 'full',
}: PaginationProps) {
  const effective =
    pagination ?? ({ page: pageProp ?? 1, totalPages: totalPagesProp ?? 1 } as Pagination)
  const handlePageChange = onPageChange ?? onChange ?? (() => undefined)
  const { page, totalPages } = effective
  const entries = buildEntries(page, totalPages)
  const atStart = page <= 1
  const atEnd = page >= totalPages
  const compact = variant === 'compact' || !pagination

  return (
    <nav aria-label={ariaLabel} className="flex w-full items-center justify-center gap-2">
      {!compact && (
        <button
          type="button"
          aria-label={firstLabel}
          disabled={atStart}
          onClick={() => handlePageChange(1)}
          className={getButtonClass(atStart)}
        >
          <ChevronsLeft size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      )}
      <button
        type="button"
        aria-label={previousLabel}
        disabled={atStart}
        onClick={() => handlePageChange(page - 1)}
        className={getButtonClass(atStart, false, compact)}
      >
        <ChevronLeft size={24} strokeWidth={2} aria-hidden="true" />
      </button>
      {compact ? (
        <span className="text-sm font-semibold text-ink-900">
          {page} / {totalPages}
        </span>
      ) : (
        entries.map((entry) =>
          typeof entry === 'number' ? (
            <button
              key={entry}
              type="button"
              aria-label={`${pageLabel} ${entry}`}
              aria-current={entry === page ? 'page' : undefined}
              onClick={() => handlePageChange(entry)}
              className={getButtonClass(false, entry === page)}
            >
              {entry}
            </button>
          ) : (
            <span
              key={entry}
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center text-sm text-ink-400"
            >
              …
            </span>
          ),
        )
      )}
      <button
        type="button"
        aria-label={nextLabel}
        disabled={atEnd}
        onClick={() => handlePageChange(page + 1)}
        className={getButtonClass(atEnd, false, compact)}
      >
        <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
      </button>
      {!compact && (
        <button
          type="button"
          aria-label={lastLabel}
          disabled={atEnd}
          onClick={() => handlePageChange(totalPages)}
          className={getButtonClass(atEnd)}
        >
          <ChevronsRight size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      )}
    </nav>
  )
}
