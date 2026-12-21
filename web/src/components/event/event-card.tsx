import { Building2, Calendar, Image as ImageIcon, MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/utils'

export interface CatalogEventCardProps {
  title: string
  imageUrl?: string | null
  imageAlt: string
  categoryChip?: string | null
  formatChip?: string | null
  dateText: string
  locationText?: string | null
  organizerName: string
  rating: number
  ratingLabel: string
  reviewsText: string
  detailsHref: string
  detailsLabel: string
  className?: string
}

export function CatalogEventCard({
  title,
  imageUrl,
  imageAlt,
  categoryChip,
  formatChip,
  dateText,
  locationText,
  organizerName,
  rating,
  ratingLabel,
  reviewsText,
  detailsHref,
  detailsLabel,
  className,
}: CatalogEventCardProps) {
  return (
    <article
      className={cn(
        'flex flex-col overflow-hidden rounded-lg bg-surface-raised shadow-elevation-1',
        className,
      )}
    >
      {imageUrl ? (
        <img src={imageUrl} alt={imageAlt} className="aspect-[16/10] w-full object-cover" />
      ) : (
        <div className="flex aspect-[16/10] items-center justify-center bg-brand-subtle">
          <ImageIcon size={48} strokeWidth={2} aria-hidden="true" className="text-brand" />
        </div>
      )}

      <div className="flex flex-1 flex-col gap-3 p-5">
        {(categoryChip || formatChip) && (
          <ul className="flex flex-wrap gap-2">
            {categoryChip && (
              <li className="rounded-full bg-brand-subtle px-3 py-1 text-xs font-semibold text-brand">
                {categoryChip}
              </li>
            )}
            {formatChip && (
              <li className="rounded-full bg-surface-subtle px-3 py-1 text-xs font-semibold text-ink-600">
                {formatChip}
              </li>
            )}
          </ul>
        )}

        <h3 className="font-heading text-[22px] font-semibold leading-[130%] text-brand">
          {title}
        </h3>

        <div className="typo-body-s flex flex-col gap-2 text-text-secondary">
          {dateText && (
            <span className="inline-flex items-center gap-2">
              <Calendar size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
              {dateText}
            </span>
          )}
          {locationText && (
            <span className="inline-flex items-center gap-2">
              <MapPin size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
              {locationText}
            </span>
          )}
          <span className="inline-flex items-center gap-2">
            <Building2
              size={16}
              strokeWidth={2}
              aria-hidden="true"
              className="shrink-0 text-text-secondary"
            />
            {organizerName}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <span
            role="img"
            aria-label={ratingLabel}
            className="inline-flex items-center gap-1 text-sm text-ink-900"
          >
            <Star
              size={16}
              strokeWidth={2}
              aria-hidden="true"
              fill="currentColor"
              className="text-accent"
            />
            <span className="font-bold">{rating.toFixed(1)}</span>
            <span className="typo-body-s text-text-secondary">{` (${reviewsText})`}</span>
          </span>
          <Link
            to={detailsHref}
            className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-accent px-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover active:bg-accent-pressed focus-visible:shadow-focus-ring focus-visible:outline-none"
          >
            {detailsLabel}
          </Link>
        </div>
      </div>
    </article>
  )
}
