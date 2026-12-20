import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FocusEvent, KeyboardEvent, ReactNode } from 'react'

import { Toast } from './toast'
import type { ToastTone } from './toast'
import { DEFAULT_TOAST_DURATION, DEFAULT_TOAST_LIMIT, ToastContext } from './toast-context'
import type { ToastContextValue, ToastOptions } from './toast-context'

export interface ToastProviderProps {
  children: ReactNode
  /** Accessible name of every toast's close button (pass a translated string). */
  closeLabel: string
  /** Max visible toasts; the oldest is dropped when exceeded. Defaults to 3. */
  limit?: number
}

interface ToastRecord {
  id: string
  tone: ToastTone
  message: ReactNode
  duration: number
}

interface ToastItemProps extends ToastRecord {
  closeLabel: string
  onDismiss: (id: string) => void
}

/**
 * One toast with its own auto-dismiss timer. The timer pauses while the
 * pointer is over the toast or focus is inside it, and resumes with the
 * remaining time. A non-finite duration (`Infinity`) makes the toast sticky.
 */
function ToastItem({ id, tone, message, duration, closeLabel, onDismiss }: ToastItemProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isFocusWithin, setIsFocusWithin] = useState(false)
  const remainingRef = useRef(duration)
  const isPaused = isHovered || isFocusWithin

  useEffect(() => {
    if (isPaused || !Number.isFinite(remainingRef.current)) return

    const startedAt = Date.now()
    const timeoutId = window.setTimeout(() => onDismiss(id), Math.max(remainingRef.current, 0))

    return () => {
      window.clearTimeout(timeoutId)
      remainingRef.current -= Date.now() - startedAt
    }
  }, [isPaused, id, onDismiss])

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget
    if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
      setIsFocusWithin(false)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      onDismiss(id)
    }
  }

  return (
    <Toast
      tone={tone}
      message={message}
      closeLabel={closeLabel}
      onClose={() => onDismiss(id)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocusWithin(true)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    />
  )
}

/**
 * Holds the toast queue and renders the viewport: fixed top-right, 24px
 * offset, z-60 (above menus). Newest toast is on top, next to the edge it
 * slides in from. The viewport is `pointer-events-none`, so it never blocks
 * clicks on the page; toasts re-enable pointer events.
 *
 * Announcements: the viewport is a plain, always-mounted container with no
 * live-region attributes. Each toast is its own live region (`role="alert"`
 * for errors, `role="status"` otherwise, both `aria-atomic`), which avoids
 * nested live regions and double announcements. Trade-off: a status/alert
 * region inserted together with its content may be missed by some screen
 * readers; we accept that, since both roles are widely announced on insertion.
 */
export function ToastProvider({
  children,
  closeLabel,
  limit = DEFAULT_TOAST_LIMIT,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastRecord[]>([])
  const counterRef = useRef(0)

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((item) => item.id !== id))
  }, [])

  const toast = useCallback(
    ({ tone, message, duration = DEFAULT_TOAST_DURATION }: ToastOptions) => {
      counterRef.current += 1
      const id = `toast-${counterRef.current}`
      setToasts((current) => [{ id, tone, message, duration }, ...current].slice(0, limit))
      return id
    },
    [limit],
  )

  const value = useMemo<ToastContextValue>(() => ({ toast, dismiss }), [toast, dismiss])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        data-toast-viewport=""
        className="pointer-events-none fixed top-6 right-6 z-60 flex flex-col gap-3"
      >
        {toasts.map((item) => (
          <ToastItem key={item.id} {...item} closeLabel={closeLabel} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}
