import type { ReactNode, SVGProps } from 'react'

import { cn } from '@/utils'

/** Heading levels allowed for card titles. */
export type CardTitleTag = 'h2' | 'h3' | 'h4'

/** Props handed to `renderLink`: spread them onto your link element. */
export interface CardLinkRenderProps {
  href: string
  className: string
  children: ReactNode
}

/**
 * Renders the title link. Default is a plain `<a href>`; pass this to use a
 * router link, e.g. `({ href, ...rest }) => <Link to={href} {...rest} />`.
 */
export type CardRenderLink = (props: CardLinkRenderProps) => ReactNode

// Classes shared by interactive cards (EventCard, OrganizationCard). The root is
// `relative` so the title link's ::after can stretch over the whole card.
export const INTERACTIVE_CARD_CLASS =
  'relative border-2 border-border-subtle bg-bg-page transition-[border-color,box-shadow] duration-150 motion-reduce:transition-none hover:border-border-accent hover:shadow-elevation-2 focus-within:border-border-accent focus-within:shadow-elevation-2'

const ICON_PROPS: SVGProps<SVGSVGElement> = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

const META_ICON_CLASS = 'size-4.5 shrink-0 text-icon-muted'

// TODO(1.2): swap to lucide <Calendar>. Path data copied from lucide-react 1.94.0 icons/calendar.
export function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg {...ICON_PROPS} className={cn(META_ICON_CLASS, className)}>
      <path d="M8 2v3" />
      <path d="M16 2v3" />
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18" />
    </svg>
  )
}

// TODO(1.2): swap to lucide <MapPin>. Path data copied from lucide-react 1.94.0 icons/map-pin.
export function MapPinIcon({ className }: { className?: string }) {
  return (
    <svg {...ICON_PROPS} className={cn(META_ICON_CLASS, className)}>
      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}

// TODO(1.2): swap to lucide <Building>. Path data copied from lucide-react 1.94.0 icons/building.
export function BuildingIcon({ className }: { className?: string }) {
  return (
    <svg {...ICON_PROPS} className={cn(META_ICON_CLASS, className)}>
      <path d="M12 10h.01" />
      <path d="M12 14h.01" />
      <path d="M12 6h.01" />
      <path d="M16 10h.01" />
      <path d="M16 14h.01" />
      <path d="M16 6h.01" />
      <path d="M8 10h.01" />
      <path d="M8 14h.01" />
      <path d="M8 6h.01" />
      <path d="M9 22v-3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
      <rect x="4" y="2" width="16" height="20" rx="2" />
    </svg>
  )
}

// TODO(1.2): swap to lucide <Star>. Path data copied from lucide-react 1.94.0 icons/star.
export function StarFilledIcon({ className }: { className?: string }) {
  return (
    <svg
      {...ICON_PROPS}
      className={cn('size-4.5 shrink-0 fill-icon-accent text-icon-accent', className)}
    >
      <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" />
    </svg>
  )
}

/** Icon + Body/S secondary text, e.g. calendar + date. */
export function MetaItem({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      {icon}
      <span className="typo-body-s min-w-0 text-text-secondary">{children}</span>
    </span>
  )
}

/**
 * Footer rating row: filled star, value (Label/M) and reviews count (Body/S muted).
 * Renders nothing without `ratingLabel`.
 */
export function RatingSummary({
  ratingLabel,
  reviewsLabel,
}: {
  ratingLabel?: string
  reviewsLabel?: string
}) {
  if (!ratingLabel) return null

  return (
    <span className="flex items-center gap-2" data-slot="rating-summary">
      <StarFilledIcon />
      <span className="typo-label-m text-text-primary">{ratingLabel}</span>
      {reviewsLabel && <span className="typo-body-s text-text-muted">{reviewsLabel}</span>}
    </span>
  )
}

/**
 * Title link with the stretched-link pattern: its ::after covers the nearest
 * `relative` ancestor (the card root), so the whole card is clickable while
 * the link stays the only interactive element around the title. Slots that
 * must stay clickable on their own (actions) sit above it with `relative z-10`.
 * `focusRadiusClass` matches the card radius so the focus ring follows it.
 */
export function CardTitleLink({
  href,
  renderLink,
  focusRadiusClass,
  children,
}: {
  href: string
  renderLink?: CardRenderLink
  focusRadiusClass: string
  children: ReactNode
}) {
  const className = cn(
    'outline-none after:absolute after:inset-0 focus-visible:after:shadow-focus-ring',
    focusRadiusClass,
  )

  if (renderLink) return renderLink({ href, className, children })

  return (
    <a href={href} className={className}>
      {children}
    </a>
  )
}
