import type { SVGProps } from 'react'
import {
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Eye,
  EyeOff,
  Info,
  LogIn,
  Lock,
  Mail,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'

import { cn } from '@/utils'

// Legacy aliases over lucide-react, kept so existing form fields keep working.
// Remove once track 4 moves the form fields to the `Icon` component.

export type IconProps = SVGProps<SVGSVGElement>

function renderLegacyIcon(LucideComponent: LucideIcon, { className, ...props }: IconProps) {
  return (
    <LucideComponent
      aria-hidden
      strokeWidth={2}
      {...props}
      className={cn('h-5 w-5 shrink-0', className)}
    />
  )
}

export function MailIcon(props: IconProps) {
  return renderLegacyIcon(Mail, props)
}

export function LockIcon(props: IconProps) {
  return renderLegacyIcon(Lock, props)
}

export function EyeIcon(props: IconProps) {
  return renderLegacyIcon(Eye, props)
}

export function EyeOffIcon(props: IconProps) {
  return renderLegacyIcon(EyeOff, props)
}

export function ChevronDownIcon(props: IconProps) {
  return renderLegacyIcon(ChevronDown, props)
}

export function LogInIcon(props: IconProps) {
  return renderLegacyIcon(LogIn, props)
}

export function AlertCircleIcon(props: IconProps) {
  return renderLegacyIcon(CircleAlert, props)
}

export function CheckCircleIcon(props: IconProps) {
  return renderLegacyIcon(CircleCheck, props)
}

export function InfoIcon(props: IconProps) {
  return renderLegacyIcon(Info, props)
}

export function AlertTriangleIcon(props: IconProps) {
  return renderLegacyIcon(TriangleAlert, props)
}
