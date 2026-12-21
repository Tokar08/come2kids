import type { Ref } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/utils'

export interface TicketOptionProps {
  name: string
  metaText: string
  priceText: string
  priceNote?: string | null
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
  priceNote,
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
        'flex w-full cursor-pointer items-center gap-3 rounded-lg border-2 p-4 text-left transition-colors',
        'focus-visible:shadow-focus-ring focus-visible:outline-none',
        selected
          ? 'border-brand bg-brand-subtle'
          : 'border-border-subtle bg-surface-raised hover:border-accent',
        soldOut &&
          'cursor-not-allowed border-border-subtle bg-surface-subtle opacity-70 hover:border-border-subtle',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2',
          selected && !soldOut
            ? 'border-brand bg-brand text-on-brand'
            : 'border-border-subtle bg-surface-raised text-transparent',
          soldOut && 'bg-surface-muted',
        )}
      >
        <Check size={16} strokeWidth={2} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className={cn('text-base font-semibold', soldOut ? 'text-ink-400' : 'text-ink-900')}>
          {name}
        </span>
        <span className="truncate text-xs text-ink-600">{metaText}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-0.5">
        <span
          className={cn(
            'text-base font-bold',
            soldOut ? 'text-ink-400 line-through' : 'text-ink-900',
          )}
        >
          {priceText}
        </span>
        {soldOut ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
            {soldOutLabel}
          </span>
        ) : (
          priceNote && <span className="text-xs text-ink-400">{priceNote}</span>
        )}
      </span>
    </button>
  )
}
