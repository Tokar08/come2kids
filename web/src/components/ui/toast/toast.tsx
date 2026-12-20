import type { ComponentPropsWithRef, ReactNode } from 'react'

import { cn } from '@/utils'

export type ToastTone = 'success' | 'error' | 'info'

export interface ToastProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  tone: ToastTone
  message: ReactNode
  /** Accessible name of the close button (no hardcoded text in components). */
  closeLabel: string
  onClose: () => void
}

const SVG_PROPS = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

// TODO(1.2): swap to lucide <Check>
function CheckGlyph({ className }: { className: string }) {
  return (
    <svg {...SVG_PROPS} className={className}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

// TODO(1.2): swap to lucide <CircleX>
function CircleXGlyph({ className }: { className: string }) {
  return (
    <svg {...SVG_PROPS} className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="m15 9-6 6" />
      <path d="m9 9 6 6" />
    </svg>
  )
}

// TODO(1.2): swap to lucide <Info>
function InfoGlyph({ className }: { className: string }) {
  return (
    <svg {...SVG_PROPS} className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  )
}

// TODO(1.2): swap to lucide <X>
function XGlyph({ className }: { className: string }) {
  return (
    <svg {...SVG_PROPS} className={className}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  )
}

const TONE_STYLES: Record<ToastTone, { border: string; icon: string; Glyph: typeof CheckGlyph }> = {
  success: { border: 'border-border-accent', icon: 'text-icon-accent', Glyph: CheckGlyph },
  error: { border: 'border-border-danger', icon: 'text-text-danger', Glyph: CircleXGlyph },
  info: { border: 'border-border-brand', icon: 'text-icon-brand', Glyph: InfoGlyph },
}

/**
 * Presentational toast pill (Figma 02 Components, Toast 515:275).
 * Role: `alert` for errors (assertive), `status` for success/info (polite).
 * Enter animation: slide down from the top + fade, 250 ms ease-out via
 * `@starting-style`; disabled under `prefers-reduced-motion`.
 */
export function Toast({
  tone,
  message,
  closeLabel,
  onClose,
  role,
  className,
  ...props
}: ToastProps) {
  const styles = TONE_STYLES[tone]
  const { Glyph } = styles

  return (
    <div
      role={role ?? (tone === 'error' ? 'alert' : 'status')}
      aria-atomic="true"
      className={cn(
        'pointer-events-auto flex h-14 w-90 max-w-[calc(100vw-3rem)] items-center gap-3 rounded-full border-3 bg-bg-page pr-4 pl-6 shadow-elevation-2',
        'transition-[opacity,translate] duration-250 ease-out starting:-translate-y-4 starting:opacity-0 motion-reduce:transition-none',
        styles.border,
        className,
      )}
      {...props}
    >
      <p className="line-clamp-2 min-w-0 flex-1 text-center typo-button-l text-text-primary">
        {message}
      </p>
      <span className={cn('inline-flex shrink-0', styles.icon)}>
        <Glyph className="size-5.5" />
      </span>
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-icon-muted focus-visible:shadow-focus-ring focus-visible:outline-none"
      >
        <XGlyph className="size-4.5" />
      </button>
    </div>
  )
}
