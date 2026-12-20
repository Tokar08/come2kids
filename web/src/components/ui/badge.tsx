import type { ComponentPropsWithRef } from 'react'

import { cn } from '@/utils'

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'accent' | 'danger'

/**
 * Props for `Badge` (Figma 02 Components, "Badge").
 *
 * `className` is appended as-is (`cn` is a plain join, no class merging), so use
 * it for layout (margins, alignment), not to override tone colours.
 */
export interface BadgeProps extends ComponentPropsWithRef<'span'> {
  tone?: BadgeTone
  /** Leading 6px dot. Decorative, hidden from assistive tech. */
  dot?: boolean
}

// Dot follows the text colour (`bg-current`) except accent, where Figma uses pink.
const TONE_CLASSES: Record<BadgeTone, { badge: string; dot: string }> = {
  neutral: { badge: 'bg-bg-muted text-text-secondary', dot: 'bg-current' },
  brand: { badge: 'bg-bg-primary-subtle text-text-brand', dot: 'bg-current' },
  success: { badge: 'bg-bg-success text-text-success', dot: 'bg-current' },
  accent: { badge: 'bg-bg-accent-subtle text-text-primary', dot: 'bg-icon-accent' },
  danger: { badge: 'bg-bg-danger text-text-danger', dot: 'bg-current' },
}

export function Badge({ tone = 'neutral', dot = true, className, children, ...props }: BadgeProps) {
  const styles = TONE_CLASSES[tone]

  return (
    <span
      className={cn(
        'typo-label-s inline-flex h-7 items-center gap-2 rounded-full px-3 whitespace-nowrap',
        styles.badge,
        className,
      )}
      {...props}
    >
      {dot && (
        <span aria-hidden="true" className={cn('size-1.5 shrink-0 rounded-full', styles.dot)} />
      )}
      {children}
    </span>
  )
}
