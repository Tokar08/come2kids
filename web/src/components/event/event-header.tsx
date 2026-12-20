import { ArrowLeft, Calendar, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/utils'
import { RatingStars } from './rating-stars'

export interface EventHeaderProps {
  title: string
  chips: string[]
  backLabel: string
  backHref: string
  dateText: string
  timeZoneText?: string | null
  addressText?: string | null
  rating?: number | null
  ratingLabel: string
  reviewsText?: string | null
  finishedBadge?: string | null
  className?: string
}

export function EventHeader({
  title,
  chips,
  backLabel,
  backHref,
  dateText,
  timeZoneText,
  addressText,
  rating,
  ratingLabel,
  reviewsText,
  finishedBadge,
  className,
}: EventHeaderProps) {
  return (
    <header className={cn('flex flex-col gap-4', className)}>
      <Link
        to={backHref}
        className="inline-flex w-fit items-center gap-2 rounded-full text-sm font-semibold text-brand transition-colors hover:text-brand-hover focus-visible:shadow-focus-ring focus-visible:outline-none"
      >
        <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
        {backLabel}
      </Link>

      {chips.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <li
              key={chip}
              className="rounded-full bg-brand-subtle px-3 py-1 text-xs font-semibold text-brand"
            >
              {chip}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="typo-h1 text-ink-900">{title}</h1>
        {finishedBadge && (
          <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-ink-600">
            {finishedBadge}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-600">
        <span className="inline-flex items-center gap-2">
          <Calendar size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
          {dateText}
          {timeZoneText && <span className="text-ink-400">({timeZoneText})</span>}
        </span>
        {addressText && (
          <span className="inline-flex items-center gap-2">
            <MapPin size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
            {addressText}
          </span>
        )}
        {rating != null && (
          <span className="inline-flex items-center gap-2">
            <RatingStars value={rating} label={ratingLabel} size={16} />
            <span className="font-semibold text-ink-900">{rating.toFixed(1)}</span>
            {reviewsText && <span>{reviewsText}</span>}
          </span>
        )}
      </div>
    </header>
  )
}
