import type { ReactNode } from 'react'
import { TicketStatusBadge } from '@/components'
import type { TicketStatus } from '@/types'
import { cn } from '@/utils'

export interface TicketCardProps {
  code: string
  ticketType: string
  dates: string
  place: string
  status: TicketStatus
  qrSlot?: ReactNode
  headingLevel?: 2 | 3 | 4
}

export function TicketCard({
  code,
  ticketType,
  dates,
  place,
  status,
  qrSlot,
  headingLevel = 3,
}: TicketCardProps) {
  const Heading = `h${headingLevel}` as 'h2' | 'h3' | 'h4'
  return (
    <article
      className={cn(
        'flex flex-col items-start justify-between gap-6 rounded-lg border-2 border-ink-200 bg-surface-raised p-6 sm:flex-row',
      )}
    >
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex items-center gap-3">
          <Heading className="font-heading text-lg font-bold leading-tight text-ink-900">
            {ticketType}
          </Heading>
          <TicketStatusBadge status={status} />
        </div>
        <p className="text-sm font-semibold text-ink-600">{code}</p>
        <p className="text-base text-ink-900">{dates}</p>
        <p className="text-sm text-ink-600">{place}</p>
      </div>
      {qrSlot ? (
        <div className="flex h-[120px] w-[120px] shrink-0 items-center justify-center rounded-md border-2 border-dashed border-ink-200">
          {qrSlot}
        </div>
      ) : null}
    </article>
  )
}
