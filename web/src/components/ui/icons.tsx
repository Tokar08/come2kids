import type { SVGProps } from 'react'

import { cn } from '@/utils'

export type IconProps = SVGProps<SVGSVGElement>

const BASE_ICON_PROPS: SVGProps<SVGSVGElement> = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

export function MailIcon({ className, ...props }: IconProps) {
  return (
    <svg {...BASE_ICON_PROPS} className={cn('h-5 w-5 shrink-0', className)} {...props}>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  )
}

export function LockIcon({ className, ...props }: IconProps) {
  return (
    <svg {...BASE_ICON_PROPS} className={cn('h-5 w-5 shrink-0', className)} {...props}>
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  )
}

export function EyeIcon({ className, ...props }: IconProps) {
  return (
    <svg {...BASE_ICON_PROPS} className={cn('h-5 w-5 shrink-0', className)} {...props}>
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

export function EyeOffIcon({ className, ...props }: IconProps) {
  return (
    <svg {...BASE_ICON_PROPS} className={cn('h-5 w-5 shrink-0', className)} {...props}>
      <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
      <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
      <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
      <path d="m2 2 20 20" />
    </svg>
  )
}

export function ChevronDownIcon({ className, ...props }: IconProps) {
  return (
    <svg {...BASE_ICON_PROPS} className={cn('h-5 w-5 shrink-0', className)} {...props}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

export function LogInIcon({ className, ...props }: IconProps) {
  return (
    <svg {...BASE_ICON_PROPS} className={cn('h-5 w-5 shrink-0', className)} {...props}>
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <polyline points="10 17 15 12 10 7" />
      <line x1="15" x2="3" y1="12" y2="12" />
    </svg>
  )
}

export function AlertCircleIcon({ className, ...props }: IconProps) {
  return (
    <svg {...BASE_ICON_PROPS} className={cn('h-5 w-5 shrink-0', className)} {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" x2="12" y1="8" y2="12" />
      <line x1="12" x2="12.01" y1="16" y2="16" />
    </svg>
  )
}

export function CheckCircleIcon({ className, ...props }: IconProps) {
  return (
    <svg {...BASE_ICON_PROPS} className={cn('h-5 w-5 shrink-0', className)} {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

export function InfoIcon({ className, ...props }: IconProps) {
  return (
    <svg {...BASE_ICON_PROPS} className={cn('h-5 w-5 shrink-0', className)} {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  )
}

export function AlertTriangleIcon({ className, ...props }: IconProps) {
  return (
    <svg {...BASE_ICON_PROPS} className={cn('h-5 w-5 shrink-0', className)} {...props}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  )
}
