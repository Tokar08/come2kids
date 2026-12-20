import type { ReactNode } from 'react'

import { Avatar, Rating } from '@/components/ui'
import { cn } from '@/utils'

/**
 * Props for `ReviewItem` (Figma 02 Components, "Review"). Not interactive.
 *
 * All text arrives ready to display (date already formatted). `ratingLabel` is
 * the accessible name of the stars (e.g. "Оцінка 4 з 5"). `actions` holds the
 * own-review controls (edit / delete icon buttons) supplied by the caller.
 * Compute `authorInitials` with `getInitials` from `@/components`.
 */
export interface ReviewItemProps {
  authorName: string
  authorInitials: string
  dateLabel: string
  /** 1..5, rounded and clamped by `Rating`. */
  rating: number
  ratingLabel: string
  text: string
  actions?: ReactNode
  className?: string
}

export function ReviewItem({
  authorName,
  authorInitials,
  dateLabel,
  rating,
  ratingLabel,
  text,
  actions,
  className,
}: ReviewItemProps) {
  return (
    <article
      className={cn(
        'flex flex-col gap-4 rounded-lg border-2 border-border-subtle bg-bg-page p-6',
        className,
      )}
    >
      <div data-slot="head" className="flex w-full items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar size="m" initials={authorInitials} />
          <div className="flex min-w-0 flex-col">
            <p className="typo-label-m text-text-primary">{authorName}</p>
            <p className="typo-caption text-text-muted">{dateLabel}</p>
          </div>
        </div>
        <div data-slot="aside" className="flex shrink-0 items-center gap-2">
          <Rating value={rating} label={ratingLabel} />
          {actions}
        </div>
      </div>

      <p className="typo-body-m w-full text-text-primary">{text}</p>
    </article>
  )
}
