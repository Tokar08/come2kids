import type { TicketStatus } from '@/types'

import { StatusBadge } from './ui'

interface TicketStatusBadgeProps {
  status: TicketStatus
  className?: string
}

/** Thin wrapper kept for existing callers; prefer `<StatusBadge domain="ticket" />`. */
export function TicketStatusBadge({ status, className }: TicketStatusBadgeProps) {
  return <StatusBadge domain="ticket" status={status} className={className} />
}
