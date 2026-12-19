import type { SVGProps } from 'react'

import { cn } from '@/utils'

export type FormIconProps = SVGProps<SVGSVGElement>

const BASE_ICON_PROPS: SVGProps<SVGSVGElement> = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.25,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

export function CheckIcon({ className, ...props }: FormIconProps) {
  return (
    <svg {...BASE_ICON_PROPS} className={cn('h-3.5 w-3.5 shrink-0', className)} {...props}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}
