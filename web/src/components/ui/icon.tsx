import type { LucideIcon, LucideProps } from 'lucide-react'

import { cn } from '@/utils'

export type IconSize = 'sm' | 'md' | 'lg'

export type IconTone = 'current' | 'primary' | 'muted' | 'brand' | 'accent' | 'on-primary'

export interface IconComponentProps extends Omit<
  LucideProps,
  'ref' | 'size' | 'width' | 'height' | 'strokeWidth' | 'absoluteStrokeWidth' | 'color'
> {
  icon: LucideIcon
  size?: IconSize
  tone?: IconTone
  label?: string
}

const SIZE_PX: Record<IconSize, number> = {
  sm: 16,
  md: 20,
  lg: 24,
}

// TEMPORARY: replace with --color-icon-* tokens from task 1.1
const TONE_CLASSES: Record<IconTone, string | undefined> = {
  current: undefined,
  primary: 'text-ink-900',
  muted: 'text-ink-400',
  brand: 'text-brand',
  accent: 'text-accent',
  'on-primary': 'text-on-brand',
}

export function Icon({
  icon: LucideComponent,
  size = 'md',
  tone = 'current',
  label,
  className,
  ...props
}: IconComponentProps) {
  const a11yProps = label
    ? { role: 'img', 'aria-label': label, 'aria-hidden': undefined }
    : { role: undefined, 'aria-label': undefined, 'aria-hidden': true }

  return (
    <LucideComponent
      {...props}
      {...a11yProps}
      size={SIZE_PX[size]}
      strokeWidth={2}
      className={cn('shrink-0', TONE_CLASSES[tone], className)}
    />
  )
}
