import type { ComponentPropsWithRef, ReactNode } from 'react'

import { cn } from '@/utils'

export type ButtonVariant = 'primary' | 'brand' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'l' | 'm'

/**
 * Props for the reusable `Button` component.
 *
 * Defaults to `type="button"` to prevent accidental form submissions.
 * Form submit buttons (e.g. on login and registration forms) must pass
 * `type="submit"` explicitly so pressing Enter submits the form.
 */
export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  isLoading?: boolean
  /** Icon rendered before the label. Replaced by a spinner while `isLoading`. */
  leadingIcon?: ReactNode
  /** Icon rendered after the label. */
  trailingIcon?: ReactNode
}

// Hover/pressed styles use `enabled:` so they never apply to a disabled button.
// TEMPORARY: replace with Figma semantic tokens from task 1.1
const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-ink-900 enabled:hover:bg-accent-hover enabled:active:bg-accent-pressed disabled:bg-surface-muted disabled:text-ink-200',
  brand:
    'bg-brand text-on-brand enabled:hover:bg-brand-hover enabled:active:bg-brand-pressed disabled:bg-surface-muted disabled:text-ink-200',
  secondary:
    'border-2 border-accent bg-transparent text-ink-900 enabled:hover:bg-accent-subtle enabled:active:bg-accent-subtle disabled:border-ink-400 disabled:text-ink-200',
  ghost:
    'bg-transparent text-brand enabled:hover:bg-surface-subtle enabled:hover:text-brand-pressed enabled:active:bg-accent-subtle enabled:active:text-brand-pressed disabled:text-ink-200',
  danger:
    'border-2 border-danger bg-transparent text-danger enabled:hover:bg-danger-subtle enabled:active:bg-danger enabled:active:text-on-brand disabled:border-ink-400 disabled:text-ink-200',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  l: 'h-12.5 px-6 text-lg',
  m: 'h-10 px-5 text-base',
}

const ICON_SLOT_SIZE_CLASSES: Record<ButtonSize, string> = {
  l: 'size-5.5',
  m: 'size-4.5',
}

export function Button({
  variant = 'primary',
  size = 'l',
  fullWidth = false,
  isLoading = false,
  leadingIcon,
  trailingIcon,
  disabled,
  type = 'button',
  className,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || isLoading
  const iconSlotClasses = cn(
    'inline-flex shrink-0 items-center justify-center [&>svg]:size-full',
    ICON_SLOT_SIZE_CLASSES[size],
  )

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-heading leading-none font-medium',
        'transition-colors duration-150 ease-out',
        'focus-visible:shadow-focus-ring focus-visible:outline-none',
        'disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {isLoading ? (
        <span aria-hidden="true" data-slot="spinner" className={iconSlotClasses}>
          <span className="size-full animate-spin rounded-full border-2 border-current border-t-transparent" />
        </span>
      ) : (
        leadingIcon && (
          <span aria-hidden="true" data-slot="leading-icon" className={iconSlotClasses}>
            {leadingIcon}
          </span>
        )
      )}
      <span>{children}</span>
      {trailingIcon && (
        <span aria-hidden="true" data-slot="trailing-icon" className={iconSlotClasses}>
          {trailingIcon}
        </span>
      )}
    </button>
  )
}
