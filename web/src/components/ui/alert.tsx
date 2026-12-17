import type { ComponentPropsWithRef, ReactNode } from 'react'

import { cn } from '@/utils'

import { AlertTriangleIcon, CheckCircleIcon, InfoIcon } from './icons'

export type AlertVariant = 'error' | 'success' | 'info'

export interface AlertProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  variant?: AlertVariant
  title?: ReactNode
  icon?: ReactNode
}

const VARIANT_STYLES: Record<
  AlertVariant,
  { container: string; icon: string; defaultIcon: ReactNode }
> = {
  error: {
    container: 'border-danger bg-danger-subtle',
    icon: 'text-danger',
    defaultIcon: <AlertTriangleIcon />,
  },
  success: {
    container: 'border-success bg-success-subtle',
    icon: 'text-success',
    defaultIcon: <CheckCircleIcon />,
  },
  info: {
    container: 'border-brand bg-brand-subtle',
    icon: 'text-brand',
    defaultIcon: <InfoIcon />,
  },
}

export function Alert({
  variant = 'info',
  title,
  icon,
  role,
  className,
  children,
  ...props
}: AlertProps) {
  const styles = VARIANT_STYLES[variant]
  const resolvedRole = role ?? (variant === 'error' ? 'alert' : 'status')

  return (
    <div
      role={resolvedRole}
      className={cn(
        'flex items-start gap-3 rounded-md border-2 px-5 py-4',
        styles.container,
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn('mt-0.5 inline-flex shrink-0 items-center', styles.icon)}
      >
        {icon ?? styles.defaultIcon}
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {title && <p className="text-base font-semibold leading-snug text-ink-900">{title}</p>}
        {children && (
          <div
            className={cn(
              'text-sm leading-normal',
              title ? 'text-ink-600' : 'font-medium text-ink-900',
            )}
          >
            {children}
          </div>
        )}
      </div>
    </div>
  )
}
