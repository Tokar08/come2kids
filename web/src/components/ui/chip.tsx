import type { ComponentPropsWithRef, ReactNode } from 'react'

import { cn } from '@/utils'

/**
 * Props for `Chip` (Figma 02 Components, "Chip"): a toggle button for
 * filters/categories. `selected` maps to `aria-pressed`; the parent owns the
 * state and flips it in `onClick`. Disabled wins over selected visually.
 * `className` is appended as-is (no class merging): use it for layout only.
 */
export interface ChipProps extends Omit<ComponentPropsWithRef<'button'>, 'aria-pressed'> {
  selected?: boolean
  /** Leading icon (18px, inherits the label colour). Decorative. */
  icon?: ReactNode
  /** Optional counter shown after the label, e.g. number of events. */
  count?: number | string
}

type ChipState = 'default' | 'selected' | 'disabled'

const STATE_CLASSES: Record<ChipState, { chip: string; count: string }> = {
  default: {
    chip: 'border-border-default bg-transparent text-text-primary enabled:hover:border-border-accent enabled:hover:bg-bg-accent-subtle',
    count: 'text-text-muted',
  },
  selected: {
    chip: 'border-border-brand bg-bg-primary text-text-on-primary',
    count: 'text-text-on-primary',
  },
  disabled: {
    chip: 'border-border-subtle bg-bg-disabled text-text-disabled',
    count: 'text-text-muted',
  },
}

export function Chip({
  selected = false,
  icon,
  count,
  disabled,
  type = 'button',
  className,
  children,
  ...props
}: ChipProps) {
  const state: ChipState = disabled ? 'disabled' : selected ? 'selected' : 'default'
  const styles = STATE_CLASSES[state]

  return (
    <button
      type={type}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        'typo-label-m inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border-2 px-4 whitespace-nowrap transition-colors',
        'focus-visible:shadow-focus-ring focus-visible:outline-none disabled:cursor-not-allowed',
        styles.chip,
        className,
      )}
      {...props}
    >
      {icon && (
        <span
          aria-hidden="true"
          className="inline-flex size-4.5 shrink-0 items-center justify-center [&>svg]:size-full"
        >
          {icon}
        </span>
      )}
      <span>{children}</span>
      {count !== undefined && <span className={cn('typo-label-s', styles.count)}>{count}</span>}
    </button>
  )
}
