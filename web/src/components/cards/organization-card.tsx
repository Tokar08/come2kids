import { ImagePlaceholder } from '@/components/ui'
import { cn } from '@/utils'

import {
  CalendarIcon,
  CardTitleLink,
  INTERACTIVE_CARD_CLASS,
  MapPinIcon,
  MetaItem,
  RatingSummary,
  type CardRenderLink,
  type CardTitleTag,
} from './card-parts'

/**
 * Props for `OrganizationCard` (Figma 02 Components, "Organization card").
 *
 * All text arrives ready to display (ratings and counts already formatted and
 * translated). Optional fields that are absent are not rendered. The name is a
 * link to `href` stretched over the whole card.
 */
export interface OrganizationCardProps {
  name: string
  href: string
  /** Custom link renderer, e.g. for a react-router `<Link to>`. Default: `<a href>`. */
  renderLink?: CardRenderLink
  titleAs?: CardTitleTag
  logoUrl?: string
  /** Alt text for `logoUrl`. Defaults to empty (decorative) since the name is shown. */
  logoAlt?: string
  cityLabel?: string
  description?: string
  ratingLabel?: string
  reviewsLabel?: string
  /** Published events count, e.g. "8 подій". */
  eventsLabel?: string
  className?: string
}

export function OrganizationCard({
  name,
  href,
  renderLink,
  titleAs: TitleTag = 'h3',
  logoUrl,
  logoAlt = '',
  cityLabel,
  description,
  ratingLabel,
  reviewsLabel,
  eventsLabel,
  className,
}: OrganizationCardProps) {
  const showFooter = Boolean(ratingLabel || eventsLabel)

  return (
    <article
      className={cn(INTERACTIVE_CARD_CLASS, 'flex flex-col gap-4 rounded-lg p-6', className)}
    >
      <div data-slot="head" className="flex w-full items-center gap-4">
        <div data-slot="logo" className="size-18 shrink-0 overflow-hidden rounded-md">
          {logoUrl ? (
            <img src={logoUrl} alt={logoAlt} className="size-full object-cover" />
          ) : (
            <ImagePlaceholder ratio="1:1" className="h-full" />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <TitleTag className="typo-h4 text-text-brand">
            <CardTitleLink href={href} renderLink={renderLink} focusRadiusClass="after:rounded-lg">
              {name}
            </CardTitleLink>
          </TitleTag>
          {cityLabel && <MetaItem icon={<MapPinIcon />}>{cityLabel}</MetaItem>}
        </div>
      </div>

      {description && <p className="typo-body-s w-full text-text-secondary">{description}</p>}

      {showFooter && (
        <div data-slot="footer" className="flex w-full items-center justify-between gap-4">
          <RatingSummary ratingLabel={ratingLabel} reviewsLabel={reviewsLabel} />
          {eventsLabel && (
            <span className="ml-auto">
              <MetaItem icon={<CalendarIcon />}>{eventsLabel}</MetaItem>
            </span>
          )}
        </div>
      )}
    </article>
  )
}
