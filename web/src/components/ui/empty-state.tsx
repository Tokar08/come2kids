import type { ComponentPropsWithRef, ReactNode } from 'react'

import { cn } from '@/utils'

export type EmptyStateTitleTag = 'h2' | 'h3' | 'h4'

export interface EmptyStateProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  /** Decorative icon (e.g. an SVG); it fills the 36px slot inside the 80px circle. */
  icon: ReactNode
  title: ReactNode
  description?: ReactNode
  /** Usually a primary `Button` size M. */
  action?: ReactNode
  /** Heading level of the title, to fit the page outline. Visual style is always H4. */
  titleAs?: EmptyStateTitleTag
}

/** Skips null, undefined, false and '' (so `cond && node` works) but keeps a deliberate 0. */
function hasContent(node: ReactNode) {
  return node != null && node !== false && node !== ''
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  titleAs: TitleTag = 'h2',
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex w-full max-w-120 flex-col items-center gap-4 py-6 text-center',
        className,
      )}
      {...props}
    >
      <div className="flex size-20 shrink-0 items-center justify-center rounded-full bg-bg-accent-subtle">
        <span
          aria-hidden="true"
          className="inline-flex size-9 items-center justify-center text-icon-brand [&>svg]:size-full"
        >
          {icon}
        </span>
      </div>

      <TitleTag className="typo-h4 text-text-primary">{title}</TitleTag>

      {hasContent(description) && (
        <p className="typo-body-m max-w-100 text-text-muted">{description}</p>
      )}

      {hasContent(action) && <div>{action}</div>}
    </div>
  )
}
