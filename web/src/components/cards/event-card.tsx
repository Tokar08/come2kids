import type { ReactNode } from 'react'

import { Badge, ImagePlaceholder } from '@/components/ui'
import { cn } from '@/utils'

import {
  BuildingIcon,
  CalendarIcon,
  CardTitleLink,
  INTERACTIVE_CARD_CLASS,
  MapPinIcon,
  MetaItem,
  RatingSummary,
  type CardRenderLink,
  type CardTitleTag,
} from './card-parts'

export type EventCardLayout = 'grid' | 'list' | 'compact'

/**
 * Props for `EventCard` (Figma 02 Components, "Event card").
 *
 * All text arrives ready to display (dates, ratings and counts already formatted
 * and translated). Optional fields that are absent are not rendered.
 * The title is a link to `href` stretched over the whole card; `action` (e.g. a
 * "Details" button) stays independently clickable. Must not contain another link
 * to `href`. Tags, description, organization and footer are not shown in `compact`.
 */
export interface EventCardProps {
  layout?: EventCardLayout
  title: string
  href: string
  /** Custom link renderer, e.g. for a react-router `<Link to>`. Default: `<a href>`. */
  renderLink?: CardRenderLink
  titleAs?: CardTitleTag
  imageUrl?: string
  /** Alt text for `imageUrl`. Defaults to empty (decorative) since the title names the card. */
  imageAlt?: string
  category?: string
  format?: string
  dateLabel: string
  locationLabel?: string
  /** Shown only in the `list` layout. */
  description?: string
  organizationName?: string
  ratingLabel?: string
  reviewsLabel?: string
  action?: ReactNode
  className?: string
}

const LAYOUT_CLASSES: Record<
  EventCardLayout,
  { root: string; image: string; content: string; title: string; meta: string }
> = {
  grid: {
    root: 'flex flex-col gap-4 rounded-lg p-4',
    image: 'h-50 w-full',
    content: 'flex w-full flex-col gap-3',
    title: 'typo-h4 text-text-brand',
    meta: 'flex flex-col gap-2',
  },
  list: {
    root: 'flex items-start gap-6 rounded-lg p-4',
    image: 'h-47.5 w-70 shrink-0',
    content: 'flex min-w-0 flex-1 flex-col gap-3',
    title: 'typo-h3 text-text-brand',
    meta: 'flex flex-row flex-wrap gap-6',
  },
  compact: {
    root: 'flex items-center gap-4 rounded-md p-3',
    image: 'size-22 shrink-0',
    content: 'flex min-w-0 flex-1 flex-col gap-1',
    title: 'typo-label-m text-text-primary',
    meta: 'flex',
  },
}

export function EventCard({
  layout = 'grid',
  title,
  href,
  renderLink,
  titleAs: TitleTag = 'h3',
  imageUrl,
  imageAlt = '',
  category,
  format,
  dateLabel,
  locationLabel,
  description,
  organizationName,
  ratingLabel,
  reviewsLabel,
  action,
  className,
}: EventCardProps) {
  const styles = LAYOUT_CLASSES[layout]
  const isCompact = layout === 'compact'
  const showTags = !isCompact && Boolean(category || format)
  const showFooter = !isCompact && Boolean(ratingLabel || action)

  return (
    <article data-layout={layout} className={cn(INTERACTIVE_CARD_CLASS, styles.root, className)}>
      <div data-slot="image" className={cn('overflow-hidden rounded-md', styles.image)}>
        {imageUrl ? (
          <img src={imageUrl} alt={imageAlt} className="size-full object-cover" />
        ) : (
          <ImagePlaceholder ratio={isCompact ? '1:1' : '16:9'} className="h-full" />
        )}
      </div>

      <div data-slot="content" className={styles.content}>
        {showTags && (
          <div data-slot="tags" className="flex flex-wrap gap-2">
            {category && (
              <Badge tone="brand" dot={false}>
                {category}
              </Badge>
            )}
            {format && (
              <Badge tone="neutral" dot={false}>
                {format}
              </Badge>
            )}
          </div>
        )}

        <TitleTag className={styles.title}>
          <CardTitleLink
            href={href}
            renderLink={renderLink}
            focusRadiusClass={isCompact ? 'after:rounded-md' : 'after:rounded-lg'}
          >
            {title}
          </CardTitleLink>
        </TitleTag>

        <div data-slot="meta" className={styles.meta}>
          <MetaItem icon={<CalendarIcon />}>{dateLabel}</MetaItem>
          {!isCompact && locationLabel && (
            <MetaItem icon={<MapPinIcon />}>{locationLabel}</MetaItem>
          )}
        </div>

        {layout === 'list' && description && (
          <p className="typo-body-m text-text-secondary">{description}</p>
        )}

        {!isCompact && organizationName && (
          <div data-slot="organization">
            <MetaItem icon={<BuildingIcon />}>{organizationName}</MetaItem>
          </div>
        )}

        {showFooter && (
          <div data-slot="footer" className="flex w-full items-center justify-between gap-4">
            <RatingSummary ratingLabel={ratingLabel} reviewsLabel={reviewsLabel} />
            {action && (
              <div data-slot="action" className="relative z-10 ml-auto">
                {action}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
