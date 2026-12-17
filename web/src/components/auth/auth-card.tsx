import { useId } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'

import { cn } from '@/utils'

export interface AuthCardProps extends Omit<ComponentPropsWithRef<'section'>, 'title'> {
  title: ReactNode
  subtitle?: ReactNode
  footer?: ReactNode
}

export function AuthCard({
  title,
  subtitle,
  footer,
  className,
  children,
  ...props
}: AuthCardProps) {
  const titleId = useId()

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        'mx-auto flex w-full max-w-[560px] flex-col gap-6 rounded-lg border-2 border-ink-200 bg-surface p-6 sm:p-12',
        className,
      )}
      {...props}
    >
      <h1 id={titleId} className="font-heading text-3xl font-bold leading-tight text-ink-900">
        {title}
      </h1>

      {subtitle && <p className="text-base leading-normal text-ink-600">{subtitle}</p>}

      {children}

      {footer && <div className="text-center text-sm text-ink-600">{footer}</div>}
    </section>
  )
}
