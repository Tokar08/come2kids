import type { ReactNode } from 'react'
import { Building2, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/utils'
import { RatingStars } from './rating-stars'

export interface OrganizerCardProps {
  name: string
  addressText?: string | null
  metroText?: string | null
  avatarUrl?: string | null
  rating?: number | null
  ratingLabel?: string
  eventsText?: string | null
  profileHref?: string | null
  profileLabel?: string
  followSlot?: ReactNode
  className?: string
}

export function OrganizerCard({
  name,
  addressText,
  metroText,
  avatarUrl,
  rating,
  ratingLabel,
  eventsText,
  profileHref,
  profileLabel,
  followSlot,
  className,
}: OrganizerCardProps) {
  return (
    <section
      className={cn(
        'flex flex-col gap-3 rounded-lg bg-surface-raised p-5 shadow-elevation-1',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        {avatarUrl ? (
          <img src={avatarUrl} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-subtle"
          >
            <Building2 size={16} strokeWidth={2} className="text-ink-600" />
          </span>
        )}
        <h3 className="font-heading text-lg font-bold leading-tight text-ink-900">{name}</h3>
      </div>

      {(addressText || metroText) && (
        <p className="inline-flex items-start gap-2 text-sm text-ink-600">
          <MapPin size={16} strokeWidth={2} aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>
            {addressText}
            {metroText && <span className="block text-ink-400">{metroText}</span>}
          </span>
        </p>
      )}

      {rating != null && ratingLabel && (
        <p className="inline-flex items-center gap-2 text-sm text-ink-600">
          <RatingStars value={rating} label={ratingLabel} size={16} />
          <span className="font-semibold text-ink-900">{rating.toFixed(1)}</span>
        </p>
      )}

      {eventsText && <p className="text-sm text-ink-600">{eventsText}</p>}

      {followSlot}

      {profileHref && profileLabel && (
        <Link
          to={profileHref}
          className="w-fit rounded-full text-sm font-semibold text-brand transition-colors hover:text-brand-hover focus-visible:shadow-focus-ring focus-visible:outline-none"
        >
          {profileLabel}
        </Link>
      )}
    </section>
  )
}
