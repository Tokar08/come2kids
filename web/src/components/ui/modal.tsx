import { useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

import { useDialogFocus } from '@/hooks/use-dialog-focus'
import { cn } from '@/utils'

import { IconButton } from './icon-button'

export interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: ReactNode
  closeLabel: string
  footer?: ReactNode
  children?: ReactNode
  className?: string
}

/**
 * Figma Modal (O / S5 overlays): 480px card, 2px ink border, radius 24, padding 32,
 * centred over a 40% scrim. Rendered above an open Drawer.
 */
export function Modal({
  isOpen,
  onClose,
  title,
  closeLabel,
  footer,
  children,
  className,
}: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  useDialogFocus(dialogRef, isOpen, onClose)

  if (!isOpen) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <div
        aria-hidden="true"
        data-testid="modal-scrim"
        className="absolute inset-0 bg-bg-overlay/40 motion-safe:animate-fade-in"
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'relative flex w-120 max-w-full flex-col gap-6 rounded-lg border-2 border-border-strong bg-bg-page p-8 shadow-elevation-3 outline-none',
          className,
        )}
      >
        <header className="flex items-center gap-4">
          <h2 id={titleId} className="typo-h3 min-w-0 flex-1 text-text-brand">
            {title}
          </h2>
          <IconButton icon={X} aria-label={closeLabel} variant="ghost" size="m" onClick={onClose} />
        </header>
        {children && <div className="flex flex-col gap-4">{children}</div>}
        {footer && <footer className="flex flex-wrap justify-end gap-3">{footer}</footer>}
      </div>
    </div>,
    document.body,
  )
}
