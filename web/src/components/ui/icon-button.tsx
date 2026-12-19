import type { ComponentPropsWithRef } from 'react'
import type { LucideIcon } from 'lucide-react'

import { cn } from '@/utils'

import { Icon, type IconSize } from './icon'

export type IconButtonVariant = 'primary' | 'secondary' | 'ghost'
export type IconButtonSize = 'l' | 'm' | 's'

/**
 * Props for the square, icon-only `IconButton`.
 *
 * `aria-label` is required because the button has no visible text.
 * Defaults to `type="button"`; pass `type="submit"` explicitly when needed.
 */
export interface IconButtonProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'aria-label' | 'children'
> {
  icon: LucideIcon
  'aria-label': string
  variant?: IconButtonVariant
  size?: IconButtonSize
}

// Hover/pressed styles use `enabled:` so they never apply to a disabled button.
// The icon inherits `currentColor`, so icon colour is set via `text-*` on the button.
const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  primary:
    'bg-bg-accent text-icon-primary enabled:hover:bg-bg-accent-hover enabled:active:bg-bg-accent-pressed disabled:bg-bg-disabled disabled:text-icon-muted',
  secondary:
    'border-2 border-border-accent bg-transparent text-icon-primary enabled:hover:bg-bg-accent-subtle enabled:active:border-border-brand enabled:active:bg-bg-accent-subtle enabled:active:text-icon-brand disabled:border-border-subtle disabled:text-icon-muted',
  ghost:
    'bg-transparent text-icon-primary enabled:hover:bg-bg-subtle enabled:active:bg-bg-accent-subtle enabled:active:text-icon-brand disabled:text-icon-muted',
}

const SIZE_CLASSES: Record<IconButtonSize, string> = {
  l: 'size-12',
  m: 'size-10',
  s: 'size-8',
}

// `Icon` only has 16/20/24 presets, so the S size (18px) is set via a size class,
// which overrides the svg width/height attributes.
const ICON_SIZE: Record<IconButtonSize, { size: IconSize; className: string }> = {
  l: { size: 'lg', className: 'size-6' },
  m: { size: 'md', className: 'size-5' },
  s: { size: 'md', className: 'size-4.5' },
}

export function IconButton({
  icon,
  variant = 'primary',
  size = 'l',
  type = 'button',
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full',
        'transition-colors duration-150 ease-out',
        'focus-visible:shadow-focus-ring focus-visible:outline-none',
        'disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    >
      <Icon icon={icon} size={ICON_SIZE[size].size} className={ICON_SIZE[size].className} />
    </button>
  )
}
