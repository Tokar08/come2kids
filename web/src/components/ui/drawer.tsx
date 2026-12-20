import { useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

import { useDialogFocus } from '@/hooks/use-dialog-focus'
import { cn } from '@/utils'

import { IconButton } from './icon-button'

export interface DrawerProps {
  isOpen: boolean
  onClose: () => void
  title: ReactNode
  /** Line under the title (e.g. "Подано: …"). */
  subtitle?: ReactNode
  /** Accessible name of the close button. */
  closeLabel: string
  /** Buttons of the sticky footer, right-aligned. */
  footer?: ReactNode
  children: ReactNode
  className?: string
}

/**
 * Figma Drawer (520:1096): 480px panel on the right, 2px ink border, 40% scrim, slides in
 * over 250 ms, closes on scrim click and Escape.
 */
export function Drawer({
  isOpen,
  onClose,
  title,
  subtitle,
  closeLabel,
  footer,
  children,
  className,
}: DrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  useDialogFocus(panelRef, isOpen, onClose)

  if (!isOpen) return null

  return createPortal(
    <div className="fixed inset-0 z-40 flex justify-end">
      <div
        aria-hidden="true"
        data-testid="drawer-scrim"
        className="absolute inset-0 bg-bg-overlay/40 motion-safe:animate-fade-in"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'relative flex h-full w-120 max-w-full flex-col border-l-2 border-border-strong bg-bg-page shadow-elevation-3 outline-none',
          'motion-safe:animate-drawer-in',
          className,
        )}
      >
        <header className="flex items-center gap-4 border-b-2 border-border-subtle px-8 py-6">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 id={titleId} className="typo-h3 text-text-brand">
              {title}
            </h2>
            {subtitle && <p className="typo-body-s text-text-secondary">{subtitle}</p>}
          </div>
          <IconButton icon={X} aria-label={closeLabel} variant="ghost" size="m" onClick={onClose} />
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-8 py-6">
          {children}
        </div>

        {footer && (
          <footer className="flex flex-wrap justify-end gap-3 border-t-2 border-border-subtle px-8 py-6">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  )
}

export interface DetailRowProps {
  label: ReactNode
  children: ReactNode
}

/** Labelled value inside a drawer: Overline label above Body/M text. */
export function DetailRow({ label, children }: DetailRowProps) {
  return (
    <div className="flex w-full flex-col gap-1">
      <dt className="typo-overline text-text-muted">{label}</dt>
      <dd className="typo-body-m text-text-primary break-words">{children}</dd>
    </div>
  )
}
