import { useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { Clock, Ticket } from 'lucide-react'
import { QuantityStepper } from '@/components/form'
import { Button } from '@/components/ui'
import { cn } from '@/utils'
import { TicketOption } from './ticket-option'

export interface TicketPanelOption {
  id: number
  name: string
  metaText: string
  priceText: string
  priceNote?: string | null
  soldOut: boolean
}

export interface TicketPanelProps {
  title: string
  groupLabel: string
  options: TicketPanelOption[]
  selectedId: number | null
  onSelect: (id: number) => void
  quantity: number
  onQuantityChange: (next: number) => void
  quantityMin: number
  quantityMax: number
  quantityLabel: string
  decreaseLabel: string
  increaseLabel: string
  totalLabel: string
  totalText: string
  purchaseLabel: string
  onPurchase: () => void
  purchaseDisabled: boolean
  purchaseBusy?: boolean
  panelDisabled?: boolean
  soldOutAlertTitle?: string | null
  soldOutAlertText?: string | null
  disabledNote?: string | null
  reserveNote: string
  soldOutLabel: string
  className?: string
}

export function TicketPanel({
  title,
  groupLabel,
  options,
  selectedId,
  onSelect,
  quantity,
  onQuantityChange,
  quantityMin,
  quantityMax,
  quantityLabel,
  decreaseLabel,
  increaseLabel,
  totalLabel,
  totalText,
  purchaseLabel,
  onPurchase,
  purchaseDisabled,
  purchaseBusy = false,
  panelDisabled = false,
  soldOutAlertTitle,
  soldOutAlertText,
  disabledNote,
  reserveNote,
  soldOutLabel,
  className,
}: TicketPanelProps) {
  const optionRefs = useRef<Record<number, HTMLButtonElement | null>>({})
  const selectable = options.filter((option) => !option.soldOut)
  const tabbableId = selectedId ?? selectable[0]?.id ?? null

  function handleGroupKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(event.key)) return
    if (selectable.length === 0) return
    event.preventDefault()
    const currentIndex = selectable.findIndex((option) => option.id === selectedId)
    const delta = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1
    const nextIndex =
      currentIndex === -1 ? 0 : (currentIndex + delta + selectable.length) % selectable.length
    const next = selectable[nextIndex]
    onSelect(next.id)
    optionRefs.current[next.id]?.focus()
  }

  return (
    <section
      className={cn(
        'flex flex-col gap-4 rounded-xl border-2 border-ink-900 bg-surface-raised p-5',
        className,
      )}
    >
      <h2 className="typo-h4 text-ink-900">{title}</h2>
      {soldOutAlertTitle && soldOutAlertText && (
        <div className="flex items-start gap-3 rounded-lg bg-accent-subtle p-4">
          <Clock
            size={20}
            strokeWidth={2}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-accent"
          />
          <span className="flex flex-col gap-1">
            <span className="text-sm font-bold text-ink-900">{soldOutAlertTitle}</span>
            <span className="text-xs text-ink-600">{soldOutAlertText}</span>
          </span>
        </div>
      )}
      {options.length > 0 && (
        <div
          role="radiogroup"
          aria-label={groupLabel}
          onKeyDown={handleGroupKeyDown}
          className="flex flex-col gap-3"
        >
          {options.map((option) => (
            <TicketOption
              key={option.id}
              ref={(node) => {
                optionRefs.current[option.id] = node
              }}
              name={option.name}
              metaText={option.metaText}
              priceText={option.priceText}
              priceNote={option.priceNote}
              selected={option.id === selectedId}
              soldOut={option.soldOut}
              soldOutLabel={soldOutLabel}
              onSelect={() => onSelect(option.id)}
              tabIndex={option.id === tabbableId ? 0 : -1}
            />
          ))}
        </div>
      )}
      <div
        aria-disabled={panelDisabled}
        className={cn(
          'flex items-center justify-between gap-3',
          panelDisabled && 'pointer-events-none opacity-50',
        )}
      >
        <span className="text-sm font-semibold text-ink-900">{quantityLabel}</span>
        <QuantityStepper
          value={quantity}
          onChange={onQuantityChange}
          min={quantityMin}
          max={quantityMax}
          label={quantityLabel}
          decreaseLabel={decreaseLabel}
          increaseLabel={increaseLabel}
        />
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-ink-900">{totalLabel}</span>
        <span className="font-heading text-xl font-bold text-ink-900">{totalText}</span>
      </div>
      <Button
        variant="primary"
        fullWidth
        onClick={onPurchase}
        disabled={purchaseDisabled}
        isLoading={purchaseBusy}
        className="!h-11 !text-base"
      >
        <span className="inline-flex w-full items-center justify-center gap-2 leading-none align-middle">
          <Ticket
            size={16}
            strokeWidth={2}
            aria-hidden="true"
            className="shrink-0 -translate-y-[0.5px]"
          />
          {purchaseLabel}
        </span>
      </Button>
      {disabledNote && <p className="text-xs font-medium text-ink-600">{disabledNote}</p>}
      <p className="text-xs text-ink-400">{reserveNote}</p>
    </section>
  )
}
