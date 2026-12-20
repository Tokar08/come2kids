import { cn } from '@/utils'
import { RatingStars } from './rating-stars'

export interface ReviewCardProps {
  initials: string
  authorName: string
  dateText: string
  rating: number
  ratingLabel: string
  text: string
  className?: string
}

export function ReviewCard({
  initials,
  authorName,
  dateText,
  rating,
  ratingLabel,
  text,
  className,
}: ReviewCardProps) {
  return (
    <article
      className={cn('flex gap-3 rounded-lg bg-surface-raised p-5 shadow-elevation-1', className)}
    >
      <span
        aria-hidden="true"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-subtle text-sm font-bold text-brand"
      >
        {initials}
      </span>
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h4 className="text-base font-semibold text-ink-900">{authorName}</h4>
          <span className="text-xs text-ink-400">{dateText}</span>
        </div>
        <RatingStars value={rating} label={ratingLabel} size={16} />
        <p className="text-sm leading-normal text-ink-600">{text}</p>
      </div>
    </article>
  )
}
