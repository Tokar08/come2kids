import type { ComponentPropsWithRef, ReactNode } from 'react'

import { cn } from '@/utils'

export type ButtonVariant = 'accent' | 'brand' | 'outline' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md'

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
  leftIcon?: ReactNode
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  accent:
    'bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-pressed disabled:bg-surface-muted disabled:text-ink-400',
  brand:
    'bg-brand text-on-brand hover:bg-brand-hover active:bg-brand-pressed disabled:bg-surface-muted disabled:text-ink-400',
  outline:
    'border border-accent bg-surface-raised text-ink-900 hover:bg-accent-subtle active:bg-accent-subtle disabled:border-ink-400 disabled:bg-transparent disabled:text-ink-400',
  ghost:
    'bg-transparent text-brand hover:bg-surface-subtle active:bg-accent-subtle disabled:bg-transparent disabled:text-ink-400',
  danger:
    'border border-danger bg-surface-raised text-danger hover:bg-danger hover:text-on-brand active:bg-danger active:text-on-brand disabled:border-ink-400 disabled:bg-transparent disabled:text-ink-400',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-6 text-base',
}

export function Button({
  variant = 'accent',
  size = 'md',
  fullWidth = false,
  isLoading = false,
  leftIcon,
  disabled,
  type = 'button',
  className,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || isLoading

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition-colors',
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
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : (
        leftIcon && (
          <span aria-hidden="true" className="inline-flex shrink-0 items-center">
            {leftIcon}
          </span>
        )
      )}
      <span>{children}</span>
    </button>
  )
}
