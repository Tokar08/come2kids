import { ArrowLeft, ArrowRight } from 'lucide-react'

import { cn } from '@/utils'

import { Icon } from './icon'

export interface PaginationProps {
  page: number
  totalPages: number
  onChange: (page: number) => void
  previousLabel: string
  nextLabel: string
  className?: string
}

/** Figma Pagination (514:290): arrows around "page / total" in Label/L. */
export function Pagination({
  page,
  totalPages,
  onChange,
  previousLabel,
  nextLabel,
  className,
}: PaginationProps) {
  const pages = Math.max(totalPages, 1)
  const arrowClasses = cn(
    'inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-icon-accent',
    'focus-visible:shadow-focus-ring focus-visible:outline-none',
    'disabled:cursor-not-allowed disabled:text-icon-muted',
  )

  return (
    <nav aria-label={`${page} / ${pages}`} className={cn('flex justify-center', className)}>
      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label={previousLabel}
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className={arrowClasses}
        >
          <Icon icon={ArrowLeft} size="lg" />
        </button>
        <span className="typo-label-l text-text-primary" aria-current="page">
          {page} / {pages}
        </span>
        <button
          type="button"
          aria-label={nextLabel}
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
          className={arrowClasses}
        >
          <Icon icon={ArrowRight} size="lg" />
        </button>
      </div>
    </nav>
  )
}
