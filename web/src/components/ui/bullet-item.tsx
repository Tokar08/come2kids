import type { HTMLAttributes } from 'react'

import { cn } from '@/utils'

/**
 * Props for `BulletItem` (Figma 02 Components, "BulletItem"): text with a pink dot.
 *
 * Renders an `<li>` by default, so wrap items in a `<ul>`. Use `as="div"`
 * when the item stands alone. The dot is decorative.
 */
export interface BulletItemProps extends HTMLAttributes<HTMLElement> {
  as?: 'li' | 'div'
}

export function BulletItem({
  as: Component = 'li',
  className,
  children,
  ...props
}: BulletItemProps) {
  return (
    <Component
      className={cn('typo-body-m flex items-start gap-3 text-text-primary', className)}
      {...props}
    >
      {/* 8x24 box keeps the 8px dot centred on the first 24px text line. */}
      <span aria-hidden="true" className="flex h-6 w-2 shrink-0 items-center">
        <span className="size-2 rounded-full bg-icon-accent" />
      </span>
      <span>{children}</span>
    </Component>
  )
}
