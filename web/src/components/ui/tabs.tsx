import { useId } from 'react'

import { cn } from '@/utils'

export interface TabOption<T extends string> {
  value: T
  label: string
}

export interface TabsProps<T extends string> {
  /** Accessible name of the tab list. */
  label: string
  options: readonly TabOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}

/**
 * Figma Tabs from TabItem (514:252): Label/L, muted when idle, brand with a 3px pink
 * indicator when active. Acts as a filter, so it is a radio-like tablist without panels.
 */
export function Tabs<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: TabsProps<T>) {
  const idPrefix = useId()
  const tabId = (tab: string) => `${idPrefix}-${tab}`
  const select = (index: number) => {
    const next = options[(index + options.length) % options.length]
    onChange(next.value)
    document.getElementById(tabId(next.value))?.focus()
  }

  return (
    <div role="tablist" aria-label={label} className={cn('flex items-start gap-2', className)}>
      {options.map((option, index) => {
        const isActive = option.value === value
        return (
          <button
            key={option.value}
            id={tabId(option.value)}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight') select(index + 1)
              if (event.key === 'ArrowLeft') select(index - 1)
            }}
            className={cn(
              'typo-label-l flex cursor-pointer flex-col items-center gap-2 pt-2 whitespace-nowrap',
              'focus-visible:rounded-sm focus-visible:shadow-focus-ring focus-visible:outline-none',
              isActive ? 'text-text-brand' : 'text-text-muted hover:text-text-secondary',
            )}
          >
            {option.label}
            <span
              aria-hidden="true"
              className={cn('h-0.75 w-full rounded-xs', isActive && 'bg-bg-accent')}
            />
          </button>
        )
      })}
    </div>
  )
}
