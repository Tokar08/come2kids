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
const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-bg-accent text-text-primary enabled:hover:bg-bg-accent-hover enabled:active:bg-bg-accent-pressed disabled:bg-bg-disabled disabled:text-text-disabled',
  brand:
    'bg-bg-primary text-text-on-primary enabled:hover:bg-bg-primary-hover enabled:active:bg-bg-primary-pressed disabled:bg-bg-disabled disabled:text-text-disabled',
  secondary:
    'border-2 border-border-accent bg-transparent text-text-primary enabled:hover:bg-bg-accent-subtle enabled:active:bg-bg-accent-subtle disabled:border-border-default disabled:text-text-disabled',
  ghost:
    'bg-transparent text-text-brand enabled:hover:bg-bg-subtle enabled:hover:text-text-brand-hover enabled:active:bg-bg-accent-subtle enabled:active:text-text-brand-hover disabled:text-text-disabled',
  danger:
    'border-2 border-border-danger bg-transparent text-text-danger enabled:hover:bg-bg-danger enabled:active:bg-bg-danger-solid enabled:active:text-text-on-primary disabled:border-border-default disabled:text-text-disabled',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  l: 'h-12.5 px-6 typo-button-l',
  m: 'h-10 px-5 typo-button-m',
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
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full',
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
