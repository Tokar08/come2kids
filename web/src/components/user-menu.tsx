import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context'
import type { AuthUser } from '@/types'

const MENU_ITEM_CLASS =
  'block w-full px-4 py-2 text-left text-sm font-semibold text-ink-900 hover:bg-brand-subtle hover:text-brand focus-visible:shadow-focus-ring'

function getInitials(user: AuthUser): string {
  const first = user.first_name?.trim().charAt(0) ?? ''
  const last = user.last_name?.trim().charAt(0) ?? ''
  return `${first}${last}`.toUpperCase() || user.email.charAt(0).toUpperCase()
}

export function UserMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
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

  if (!user) return null

  function handleLogout() {
    setIsOpen(false)
    logout()
    void navigate('/')
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full border border-ink-200 bg-surface-raised px-2 py-1 focus-visible:shadow-focus-ring"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-subtle text-xs font-bold text-brand">
          {getInitials(user)}
        </span>
        <span className="text-sm font-semibold text-ink-900">{user.first_name || user.email}</span>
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
          className="absolute right-0 top-full z-50 mt-2 w-48 rounded-md border border-ink-200 bg-surface-raised py-2 shadow-elevation-2"
        >
          <Link
            role="menuitem"
            to="/profile"
            onClick={() => setIsOpen(false)}
            className={MENU_ITEM_CLASS}
          >
            Профіль
          </Link>
          <Link
            role="menuitem"
            to="/tickets"
            onClick={() => setIsOpen(false)}
            className={MENU_ITEM_CLASS}
          >
            Мої квитки
          </Link>
          <button role="menuitem" type="button" onClick={handleLogout} className={MENU_ITEM_CLASS}>
            Вийти
          </button>
        </div>
      )}
    </div>
  )
}
