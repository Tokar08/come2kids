import type { ComponentPropsWithRef } from 'react'

import { cn } from '@/utils'

export type DividerOrientation = 'horizontal' | 'vertical'

/**
 * Props for `Divider` (Figma 02 Components, "Divider"): a 1px `border/subtle` line.
 *
 * By default it is a `role="separator"` with `aria-orientation`. Pass
 * `decorative` when the line is purely visual; it is then `aria-hidden`.
 * The vertical variant stretches to the parent's height (`self-stretch`), so
 * use it inside a flex row. Length is decided by the container.
 */
export interface DividerProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'role'> {
  orientation?: DividerOrientation
  decorative?: boolean
}

const ORIENTATION_CLASSES: Record<DividerOrientation, string> = {
  horizontal: 'h-px w-full',
  vertical: 'w-px self-stretch',
}

export function Divider({
  orientation = 'horizontal',
  decorative = false,
  className,
  ...props
}: DividerProps) {
  const a11yProps = decorative
    ? { 'aria-hidden': true as const }
    : { role: 'separator' as const, 'aria-orientation': orientation }

  return (
    <div
      {...a11yProps}
      className={cn('shrink-0 bg-border-subtle', ORIENTATION_CLASSES[orientation], className)}
      {...props}
    />
  )
}
