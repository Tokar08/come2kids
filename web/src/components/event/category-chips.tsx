import { cn } from '@/utils'

export interface CategoryChipItem {
  id: string
  label: string
  count: number
}

export interface CategoryChipsProps {
  items: CategoryChipItem[]
  activeId: string | null
  onSelect: (id: string) => void
  ariaLabel: string
  className?: string
}

export function CategoryChips({
  items,
  activeId,
  onSelect,
  ariaLabel,
  className,
}: CategoryChipsProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn('flex flex-nowrap gap-2 overflow-x-auto', className)}
    >
      {items.map((item) => {
        const active = item.id === activeId
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(item.id)}
            className={cn(
              'inline-flex cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors focus-visible:shadow-focus-ring focus-visible:outline-none',
              active
                ? 'border-brand bg-brand text-on-brand'
                : 'border-border-subtle bg-surface-raised text-ink-900 hover:border-accent',
            )}
          >
            {item.label}
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-xs tabular-nums',
                active ? 'bg-brand-hover text-on-brand' : 'bg-surface-subtle text-ink-600',
              )}
            >
              {item.count}
            </span>
          </button>
        )
      })}
    </div>
  )
}
