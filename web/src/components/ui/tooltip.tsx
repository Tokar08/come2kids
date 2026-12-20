import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'

import { cn } from '@/utils'

/** Figma: "overlay on hover, 300 ms delay". */
export const TOOLTIP_DELAY_MS = 300

/**
 * Props for `Tooltip` (Figma 02 Components, "Tooltip").
 *
 * `children` must be a single element: the trigger (usually a button or link).
 * Design choice (hybrid):
 * - pointer/focus listeners and positioning live on a wrapper `<span>`, so the
 *   trigger does not need to forward refs or event handlers;
 * - `cloneElement` only adds `aria-describedby` to the trigger while the tooltip
 *   is visible, because the description must sit on the focusable element, not
 *   on the wrapper. Existing `aria-describedby` ids are kept.
 *
 * Trigger requirements: the trigger is wrapped in an `inline-flex` `<span>`
 * (pass `className`, e.g. `flex w-full`, to replace that layout for block
 * triggers). The trigger must be a single element that forwards
 * `aria-describedby` to its focusable DOM node; Fragments are not supported.
 *
 * Behaviour: pointer hover shows the tooltip after 300 ms; keyboard focus shows
 * it immediately (the user moved there on purpose). Pointer leave, blur and
 * Escape hide it. While open, the tooltip is hoverable (WCAG 1.4.13): it is part
 * of the wrapper and the gap above the trigger is padding, so moving the pointer
 * from the trigger onto the tooltip keeps it open. Escape is consumed while the
 * tooltip is open (`stopPropagation`), so an enclosing dialog does not also
 * close; when closed, Escape passes through untouched.
 * Placement: above the trigger, centred, arrow pointing down. The tooltip stays
 * mounted and fades (150 ms opacity, `motion-reduce` disables it); while hidden
 * it is `aria-hidden`, `invisible` and ignores the pointer.
 */
export interface TooltipProps {
  content: ReactNode
  children: ReactElement<{ 'aria-describedby'?: string }>
  /**
   * Layout classes for the wrapper `<span>`. They replace the default `inline-flex`
   * (`relative` is always kept), because `cn` does not merge conflicting classes.
   */
  className?: string
}

export function Tooltip({ content, children, className }: TooltipProps) {
  const tooltipId = useId()
  const [isOpen, setIsOpen] = useState(false)
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearShowTimer = useCallback(() => {
    if (showTimerRef.current !== null) {
      clearTimeout(showTimerRef.current)
      showTimerRef.current = null
    }
  }, [])

  const show = useCallback(() => {
    clearShowTimer()
    setIsOpen(true)
  }, [clearShowTimer])

  const hide = useCallback(() => {
    clearShowTimer()
    setIsOpen(false)
  }, [clearShowTimer])

  const scheduleShow = useCallback(() => {
    clearShowTimer()
    showTimerRef.current = setTimeout(() => {
      showTimerRef.current = null
      setIsOpen(true)
    }, TOOLTIP_DELAY_MS)
  }, [clearShowTimer])

  // Clear a pending show timer on unmount.
  useEffect(() => clearShowTimer, [clearShowTimer])

  // Escape hides the tooltip wherever focus is (WCAG 1.4.13 dismissible).
  // Listening in the capture phase on document runs before any element or
  // bubble-phase listener, so stopPropagation keeps an enclosing modal from
  // also handling this Escape. Only attached while open.
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      hide()
    }
    document.addEventListener('keydown', handleKeyDown, true)
    return () => document.removeEventListener('keydown', handleKeyDown, true)
  }, [isOpen, hide])

  const existingDescribedBy = children.props['aria-describedby']
  const trigger = cloneElement(children, {
    'aria-describedby': isOpen ? cn(existingDescribedBy, tooltipId) : existingDescribedBy,
  })

  return (
    <span
      className={cn('relative', className ?? 'inline-flex')}
      onPointerEnter={scheduleShow}
      onPointerLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {trigger}
      <span
        id={tooltipId}
        role="tooltip"
        aria-hidden={!isOpen}
        className={cn(
          // pb-1 (not mb-1): the 4px gap belongs to the tooltip's hit area, so the
          // pointer never leaves the wrapper on its way from trigger to tooltip.
          'absolute bottom-full left-1/2 z-50 flex -translate-x-1/2 flex-col items-center pb-1',
          'transition-[opacity,visibility] duration-150 motion-reduce:transition-none',
          isOpen ? 'visible opacity-100' : 'pointer-events-none invisible opacity-0',
        )}
      >
        <span className="typo-body-s rounded-sm bg-bg-inverse px-3 py-2 whitespace-nowrap text-text-inverse">
          {content}
        </span>
        <svg
          aria-hidden="true"
          width="12"
          height="6"
          viewBox="0 0 12 6"
          className="shrink-0 fill-bg-inverse"
        >
          <path d="M0 0h12L6 6z" />
        </svg>
      </span>
    </span>
  )
}
