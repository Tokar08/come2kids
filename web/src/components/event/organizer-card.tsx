import type { ReactNode } from 'react'
import { ArrowRight, MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/utils'

export interface OrganizerCardProps {
  name: string
  variant?: 'panel' | 'inline'
  overline?: string | null
  initials?: string | null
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
  variant = 'panel',
  overline,
  initials,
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
  if (variant === 'inline') {
    return (
      <section
        className={cn(
          'flex items-center gap-4 rounded-lg border border-border-subtle bg-surface-raised p-5',
          className,
        )}
      >
        <MapPin size={32} strokeWidth={2} aria-hidden="true" className="shrink-0 text-brand" />
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="font-heading text-lg font-bold leading-tight text-ink-900">{name}</h3>
          {(addressText || metroText) && (
            <p className="text-xs leading-snug text-ink-600">
              {addressText}
              {metroText && (
                <>
                  <span className="text-ink-400"> · </span>
                  <span>{metroText}</span>
                </>
              )}
            </p>
          )}
        </div>
      </section>
    )
  }

  return (
    <section
      className={cn(
        'flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface-raised p-5',
        className,
      )}
    >
      {overline && <p className="typo-overline text-text-muted uppercase">{overline}</p>}
      <div className="flex items-center gap-3">
        {avatarUrl ? (
          <img src={avatarUrl} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-subtle text-sm font-bold text-brand"
          >
            {initials ?? name.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="font-heading text-lg font-bold leading-tight text-ink-900">{name}</h3>
          {rating != null && (
            <p className="inline-flex flex-wrap items-center gap-1.5 text-sm text-ink-600">
              <span
                role="img"
                aria-label={ratingLabel}
                className="inline-flex items-center gap-1.5"
              >
                <Star
                  size={14}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="text-ink-900"
                  fill="currentColor"
                />
                <span className="font-semibold text-ink-900">{rating.toFixed(1)}</span>
              </span>
              {eventsText && (
                <>
                  <span>· </span>
                  <span>{eventsText}</span>
                </>
              )}
            </p>
          )}
        </div>
      </div>
      {(addressText || metroText) && (
        <p className="flex items-start gap-2 text-sm text-ink-600">
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-subtle text-brand"
          >
            <MapPin size={16} strokeWidth={2} />
          </span>
          <span>
            {addressText}
            {metroText && (
              <>
                <span className="text-ink-400"> · </span>
                <span>{metroText}</span>
              </>
            )}
          </span>
        </p>
      )}
      {followSlot}
      {profileHref && profileLabel && (
        <Link
          to={profileHref}
          className="inline-flex w-fit items-center gap-1 rounded-full text-sm font-semibold text-brand transition-colors hover:text-brand-hover focus-visible:shadow-focus-ring focus-visible:outline-none"
        >
          {profileLabel}
          <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
        </Link>
      )}
    </section>
  )
}
