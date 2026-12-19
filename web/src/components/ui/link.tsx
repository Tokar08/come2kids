import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'

import { cn } from '@/utils'

import { Icon } from './icon'

interface LinkOwnProps<E extends ElementType> {
  /** Element or component to render, e.g. react-router's `Link`. Defaults to `<a>`. */
  as?: E
  /** Shows a decorative trailing arrow after the text. */
  arrow?: boolean
  className?: string
  children?: ReactNode
}

/**
 * Props for the polymorphic text `Link`: own props plus the props of the `as` element
 * (`href` for `<a>`, `to` for react-router's `Link`, ...).
 */
export type LinkProps<E extends ElementType = 'a'> = LinkOwnProps<E> &
  Omit<ComponentPropsWithRef<E>, keyof LinkOwnProps<E>>

// TEMPORARY: replace with Figma semantic tokens from task 1.1
export function Link<E extends ElementType = 'a'>({
  as,
  arrow = false,
  className,
  children,
  ...props
}: LinkProps<E>) {
  const Component: ElementType = as ?? 'a'

  return (
    <Component
      className={cn(
        'inline-flex items-center gap-1 font-sans text-base/[1.4] font-semibold text-brand',
        'transition-colors duration-150 ease-out hover:text-brand-pressed',
        'focus-visible:shadow-focus-ring focus-visible:outline-none',
        className,
      )}
      {...props}
    >
      {children}
      {arrow && <Icon icon={ArrowRight} size="sm" />}
    </Component>
  )
}
