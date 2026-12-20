import type { ComponentPropsWithRef } from 'react'

import { cn } from '@/utils'

const MAX_RATING = 5

/**
 * Props for `Rating` (Figma 02 Components, "Rating"), read-only.
 *
 * Figma only has whole stars, so `value` is clamped to 0..5 and rounded to the
 * nearest integer (3.5 -> 4, 3.4 -> 3); half stars are not drawn.
 * `label` is the accessible name (e.g. a translated "Rating 4 of 5"); the
 * component has no built-in text. Stars are decorative.
 */
export interface RatingProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'role'> {
  value: number
  label: string
}

// TODO(1.2): swap to lucide <Star /> once lucide-react is installed.
// Path data copied from lucide-react 1.94.0 icons/star.
function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-filled={filled}
      className={cn(
        'size-5 shrink-0',
        filled ? 'fill-icon-accent text-icon-accent' : 'text-icon-muted',
      )}
    >
      <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" />
    </svg>
  )
}

function normalizeRating(value: number): number {
  if (Number.isNaN(value)) return 0
  return Math.round(Math.min(MAX_RATING, Math.max(0, value)))
}

export function Rating({ value, label, className, ...props }: RatingProps) {
  const filledCount = normalizeRating(value)

  return (
    <div
      role="img"
      aria-label={label}
      className={cn('inline-flex items-center gap-1', className)}
      {...props}
    >
      {Array.from({ length: MAX_RATING }, (_, index) => (
        <StarIcon key={index} filled={index < filledCount} />
      ))}
    </div>
  )
}
