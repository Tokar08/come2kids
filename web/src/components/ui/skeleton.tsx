import type { ComponentPropsWithRef } from 'react'

import { cn } from '@/utils'

export type SkeletonShape = 'line' | 'circle' | 'block'

export interface SkeletonProps extends Omit<ComponentPropsWithRef<'div'>, 'aria-hidden'> {
  shape?: SkeletonShape
  /**
   * Drops the default size classes of the shape so the consumer can size the
   * skeleton via `className` (e.g. `h-4 w-60`). `cn` is a plain join without
   * tailwind-merge, so passing `w-60` next to the default `w-full` would leave
   * both classes in place and the winner would depend on CSS order.
   */
  unsized?: boolean
}

const SHAPE_RADIUS: Record<SkeletonShape, string> = {
  line: 'rounded-sm',
  circle: 'rounded-full',
  block: 'rounded-md',
}

const SHAPE_SIZE: Record<SkeletonShape, string> = {
  line: 'h-4 w-full',
  circle: 'size-10',
  block: 'h-45 w-full',
}

/**
 * Decorative loading placeholder (always `aria-hidden`). Announcing the loading
 * state is the consumer's job: set `aria-busy="true"` on the container that is
 * being loaded and render the skeletons inside it.
 */
export function Skeleton({ shape = 'line', unsized = false, className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-skeleton-pulse bg-bg-muted motion-reduce:animate-none',
        SHAPE_RADIUS[shape],
        !unsized && SHAPE_SIZE[shape],
        className,
      )}
      {...props}
      aria-hidden="true"
    />
  )
}
