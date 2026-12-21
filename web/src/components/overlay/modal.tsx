import { useEffect, useId, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { Button } from '@/components/ui'
import { cn } from '@/utils'
import { OVERLAY_DURATION, useOverlay } from './use-overlay'

export type ModalType = 'default' | 'confirm'

interface BaseModalProps {
  open?: boolean
  isOpen?: boolean
  onClose: () => void
  title: string
  closeLabel: string
  children?: ReactNode
  footer?: ReactNode
}

export type ModalProps = BaseModalProps &
  (
    | { type?: 'default'; confirmLabel?: never; cancelLabel?: never; onConfirm?: never }
    | { type: 'confirm'; confirmLabel: string; cancelLabel: string; onConfirm: () => void }
  )

const CLOSE_BUTTON_CLASS =
  'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full p-1 text-ink-600 transition-colors hover:text-brand focus-visible:shadow-focus-ring'

export function Modal(props: ModalProps) {
  const { open, isOpen, onClose, title, closeLabel, children, footer } = props
  const effectiveOpen = isOpen ?? open ?? false
  const titleId = useId()
  const panelRef = useOverlay(effectiveOpen, onClose)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(effectiveOpen))
    return () => cancelAnimationFrame(frame)
  }, [effectiveOpen])

  if (!effectiveOpen) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        data-testid="modal-scrim"
        onClick={onClose}
        className={cn(
          'absolute inset-0 bg-ink-900/40 transition-opacity motion-reduce:transition-none',
          visible ? 'opacity-100' : 'opacity-0',
        )}
        style={{ transitionDuration: `${OVERLAY_DURATION.modal}ms` }}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'relative flex max-h-[calc(100dvh-2rem)] w-full max-w-[560px] flex-col gap-4 rounded-lg bg-surface-raised p-6 shadow-elevation-3 transition-[opacity,transform] focus:outline-none motion-reduce:transition-none',
          visible ? 'scale-100 opacity-100' : 'scale-95 opacity-0',
        )}
        style={{ transitionDuration: `${OVERLAY_DURATION.modal}ms` }}
      >
        <div className="flex shrink-0 items-start justify-between gap-4">
          <h2 id={titleId} className="font-heading text-xl font-bold leading-tight text-ink-900">
            {title}
          </h2>
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className={CLOSE_BUTTON_CLASS}
          >
            <X size={24} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {props.type === 'confirm' ? (
          <div className="flex shrink-0 justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              {props.cancelLabel}
            </Button>
            <Button type="button" variant="brand" onClick={props.onConfirm}>
              {props.confirmLabel}
            </Button>
          </div>
        ) : footer ? (
          <div className="flex shrink-0 justify-end gap-2">{footer}</div>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}
