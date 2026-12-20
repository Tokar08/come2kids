import type { ComponentPropsWithRef } from 'react'

import { cn } from '@/utils'

export type ImagePlaceholderRatio = 'card' | '16:9' | '1:1' | 'cover'

export interface ImagePlaceholderProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'role' | 'aria-hidden' | 'aria-label'
> {
  ratio?: ImagePlaceholderRatio
  /** Accessible name. When set the placeholder is exposed as `role="img"`, otherwise it is hidden. */
  label?: string
}

const RATIO_STYLES: Record<ImagePlaceholderRatio, { aspect: string; icon: string }> = {
  card: { aspect: 'aspect-[505/151]', icon: 'size-12' },
  '16:9': { aspect: 'aspect-video', icon: 'size-12' },
  '1:1': { aspect: 'aspect-square', icon: 'size-10' },
  cover: { aspect: 'aspect-[15/4]', icon: 'size-12' },
}

// TODO(1.2): swap to lucide Image
function ImageIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    </svg>
  )
}

export function ImagePlaceholder({
  ratio = 'card',
  label,
  className,
  ...props
}: ImagePlaceholderProps) {
  const styles = RATIO_STYLES[ratio]
  // Applied after the props spread and always sets all three attributes, so `label` is the
  // only way to name the placeholder even if untyped role/aria props reach the component.
  const a11yProps = label
    ? { role: 'img', 'aria-label': label, 'aria-hidden': undefined }
    : { role: undefined, 'aria-label': undefined, 'aria-hidden': true as const }

  return (
    <div
      className={cn(
        'flex w-full items-center justify-center overflow-hidden rounded-md bg-bg-primary-subtle text-icon-brand',
        styles.aspect,
        className,
      )}
      {...props}
      {...a11yProps}
    >
      <ImageIcon className={cn('shrink-0', styles.icon)} />
    </div>
  )
}
