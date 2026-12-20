import { useId } from 'react'
import { Calendar } from 'lucide-react'
import { Select } from '@/components/form'
import type { SelectOption } from '@/components/form'
import { cn } from '@/utils'

export type CatalogFiltersPatch = {
  city?: string
  from?: string
  to?: string
  format?: string
  sort?: string
}

export interface CatalogFiltersProps {
  city: string
  from: string
  to: string
  format: string
  sort: string
  cityOptions: SelectOption[]
  formatOptions: SelectOption[]
  sortOptions: SelectOption[]
  cityLabel: string
  fromLabel: string
  toLabel: string
  formatLabel: string
  sortLabel: string
  onChange: (patch: CatalogFiltersPatch) => void
  className?: string
}

function DateField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink-900">
        {label}
      </label>
      <div className="relative">
        <Calendar
          size={16}
          strokeWidth={2}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-600"
        />
        <input
          id={id}
          type="date"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cn(
            'h-[50px] w-full rounded-full border-2 border-ink-400 bg-surface-raised pl-10 pr-5 text-base text-ink-900 transition-colors',
            'hover:border-accent focus:border-brand focus:shadow-focus-ring focus:outline-none',
            '[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0',
            '[&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full',
            '[&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0',
          )}
        />
      </div>
    </div>
  )
}

export function CatalogFilters({
  city,
  from,
  to,
  format,
  sort,
  cityOptions,
  formatOptions,
  sortOptions,
  cityLabel,
  fromLabel,
  toLabel,
  formatLabel,
  sortLabel,
  onChange,
  className,
}: CatalogFiltersProps) {
  return (
    <div className={cn('grid grid-cols-1 gap-4 sm:grid-cols-5', className)}>
      <Select
        label={cityLabel}
        options={cityOptions}
        value={city}
        onChange={(event) => onChange({ city: event.target.value })}
      />
      <DateField label={fromLabel} value={from} onChange={(value) => onChange({ from: value })} />
      <DateField label={toLabel} value={to} onChange={(value) => onChange({ to: value })} />
      <Select
        label={formatLabel}
        options={formatOptions}
        value={format}
        onChange={(event) => onChange({ format: event.target.value })}
      />
      <Select
        label={sortLabel}
        options={sortOptions}
        value={sort}
        onChange={(event) => onChange({ sort: event.target.value })}
      />
    </div>
  )
}
