import type { ComponentPropsWithRef, ReactNode } from 'react'

import { cn } from '@/utils'

export type AvatarSize = 'l' | 'm' | 's'

/**
 * Props for `Avatar` (Figma 02 Components, "Avatar").
 *
 * Renders `initials` when given, otherwise `icon` (default: user icon).
 * The component does not compute initials; the caller passes them.
 * With `label` the avatar is `role="img"` named by it; without it the avatar
 * is decorative (`aria-hidden`), e.g. when the name is shown next to it.
 * `className` is appended as-is (no class merging): use it for layout only.
 */
export interface AvatarProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  size?: AvatarSize
  initials?: string
  icon?: ReactNode
  label?: string
}

const SIZE_CLASSES: Record<AvatarSize, { box: string; text: string; icon: string }> = {
  l: { box: 'size-16', text: 'typo-label-l', icon: 'size-8' },
  m: { box: 'size-10', text: 'typo-label-m', icon: 'size-5' },
  s: { box: 'size-8', text: 'typo-label-s', icon: 'size-4' },
}

// TODO(1.2): swap to lucide <User /> once lucide-react is installed.
// Path data copied from lucide-react 1.94.0 icons/user.
function DefaultUserIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

export function Avatar({ size = 'm', initials, icon, label, className, ...props }: AvatarProps) {
  const sizes = SIZE_CLASSES[size]
  const a11yProps = label
    ? { role: 'img' as const, 'aria-label': label }
    : { 'aria-hidden': true as const }

  return (
    <span
      {...a11yProps}
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-bg-accent-subtle text-text-brand',
        sizes.box,
        className,
      )}
      {...props}
    >
      {initials ? (
        <span aria-hidden="true" className={sizes.text}>
          {initials}
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={cn('inline-flex items-center justify-center [&>svg]:size-full', sizes.icon)}
        >
          {icon ?? <DefaultUserIcon />}
        </span>
      )}
    </span>
  )
}
