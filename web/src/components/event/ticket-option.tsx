import type { Ref } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/utils'

export interface TicketOptionProps {
  name: string
  metaText: string
  priceText: string
  selected: boolean
  soldOut: boolean
  soldOutLabel: string
  onSelect: () => void
  tabIndex?: number
  ref?: Ref<HTMLButtonElement>
}

export function TicketOption({
  name,
  metaText,
  priceText,
  selected,
  soldOut,
  soldOutLabel,
  onSelect,
  tabIndex,
  ref,
}: TicketOptionProps) {
  return (
    <button
      ref={ref}
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={soldOut}
      tabIndex={tabIndex}
      onClick={onSelect}
      className={cn(
        'flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border-2 p-4 text-left transition-colors',
        'focus-visible:shadow-focus-ring focus-visible:outline-none',
        selected
          ? 'border-brand bg-brand-subtle'
          : 'border-border-subtle bg-surface-raised hover:border-accent',
        soldOut && 'cursor-not-allowed opacity-60 hover:border-border-subtle',
      )}
    >
      <span className="flex min-w-0 flex-col gap-1">
        <span className="text-base font-semibold text-ink-900">{name}</span>
        <span className="text-xs text-ink-600">{metaText}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <span className="flex flex-col items-end gap-1">
          <span className="text-base font-bold text-ink-900">{priceText}</span>
          {soldOut && (
            <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs font-semibold text-ink-600">
              {soldOutLabel}
            </span>
          )}
        </span>
        {selected && !soldOut && (
          <span
            aria-hidden="true"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand text-on-brand"
          >
            <Check size={16} strokeWidth={2} />
          </span>
        )}
      </span>
    </button>
  )
}
