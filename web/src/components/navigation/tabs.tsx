import { useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { TabItem } from './tab-item'

export interface Tab<T extends string = string> {
  value: T
  label: string
}

export interface TabsProps<T extends string = string> {
  items?: Tab<T>[]
  options?: Tab<T>[]
  value: T
  onChange: (value: T) => void
  ariaLabel?: string
  label?: string
}

export function Tabs<T extends string = string>({
  items,
  options,
  value,
  onChange,
  ariaLabel,
  label,
}: TabsProps<T>) {
  const tabs = items ?? options ?? []
  const aria = ariaLabel ?? label ?? ''
  const listRef = useRef<HTMLDivElement>(null)
  const activeValue = tabs.some((item) => item.value === value) ? value : tabs[0]?.value

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()

    const currentIndex = tabs.findIndex((item) => item.value === activeValue)
    let nextIndex = currentIndex
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length
    if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = tabs.length - 1

    const next = tabs[nextIndex]
    if (!next) return
    onChange(next.value)
    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    buttons?.[nextIndex]?.focus()
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={aria}
      onKeyDown={handleKeyDown}
      className="flex items-center gap-8 border-b border-ink-200"
    >
      {tabs.map((item) => (
        <TabItem
          key={item.value}
          label={item.label}
          active={item.value === activeValue}
          onSelect={() => onChange(item.value)}
        />
      ))}
    </div>
  )
}
