import { useEffect, useRef, useState } from 'react'
import { cn, useLocale } from '@/utils'
import type { PreferredLocale } from '@/types'

const LOCALES: PreferredLocale[] = ['uk', 'en']

const MENU_ITEM_CLASS =
  'block w-full px-4 py-2 text-left text-sm font-semibold text-ink-900 hover:bg-brand-subtle hover:text-brand focus-visible:shadow-focus-ring'

export function LocaleMenu() {
  const { locale, setLocale } = useLocale()
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
        buttonRef.current?.focus()
      }
    }

    function handleMouseDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handleMouseDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleMouseDown)
    }
  }, [isOpen])

  function handleSelect(next: PreferredLocale) {
    setLocale(next)
    setIsOpen(false)
    buttonRef.current?.focus()
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-1 rounded-full px-2 py-1 text-sm font-semibold text-ink-900 hover:text-brand focus-visible:shadow-focus-ring"
      >
        {locale}
        <svg aria-hidden="true" viewBox="0 0 12 12" className="h-3 w-3">
          <path
            d="M2.5 4.5 6 8l3.5-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-28 rounded-md border border-ink-200 bg-surface-raised py-2 shadow-elevation-2"
        >
          {LOCALES.map((value) => (
            <button
              key={value}
              type="button"
              role="menuitem"
              onClick={() => handleSelect(value)}
              className={cn(MENU_ITEM_CLASS, value === locale && 'text-brand')}
            >
              {value}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
