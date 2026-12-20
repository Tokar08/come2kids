import type { ComponentPropsWithRef, ReactNode } from 'react'

import { cn } from '@/utils'

export type AlertTone = 'info' | 'success' | 'danger' | 'accent'

export interface AlertProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  tone?: AlertTone
  title?: ReactNode
  /** Rendered below the texts, e.g. a "read more" `<Link>`. */
  action?: ReactNode
  /** Overrides the default tone icon; sized to the 24px icon slot. */
  icon?: ReactNode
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

// TODO(1.2): swap to lucide <Info>
function InfoGlyph() {
  return (
    <svg {...SVG_PROPS}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  )
}

// TODO(1.2): swap to lucide <CircleCheck>
function CircleCheckGlyph() {
  return (
    <svg {...SVG_PROPS}>
      <circle cx="12" cy="12" r="10" />
      <path d="m16 9-5.5 5.5L8 12" />
    </svg>
  )
}

// TODO(1.2): swap to lucide <TriangleAlert>
function TriangleAlertGlyph() {
  return (
    <svg {...SVG_PROPS}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  )
}

// TODO(1.2): swap to lucide <Clock>
function ClockGlyph() {
  return (
    <svg {...SVG_PROPS}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  )
}

const TONE_STYLES: Record<AlertTone, { container: string; icon: string; Glyph: typeof InfoGlyph }> =
  {
    info: {
      container: 'border-border-brand bg-bg-primary-subtle',
      icon: 'text-icon-brand',
      Glyph: InfoGlyph,
    },
    success: {
      container: 'border-border-success bg-bg-success',
      icon: 'text-text-success',
      Glyph: CircleCheckGlyph,
    },
    danger: {
      container: 'border-border-danger bg-bg-danger',
      icon: 'text-text-danger',
      Glyph: TriangleAlertGlyph,
    },
    accent: {
      container: 'border-border-accent bg-bg-accent-subtle',
      icon: 'text-icon-accent',
      Glyph: ClockGlyph,
    },
  }

function hasContent(node: ReactNode): boolean {
  return node != null && node !== false && node !== ''
}

/**
 * Inline status banner (Figma 02 Components, Alert 543:980).
 * Tones: info (violet), success, danger, accent (pink = waiting / review).
 * Role: `alert` for danger (assertive), `status` otherwise; a `role` prop wins.
 * Static, non-urgent danger banners already present on page load should pass
 * `role="status"` so screen readers do not interrupt with them.
 * Empty slots (`null`, `undefined`, `false`, `''`) are skipped; `0` is rendered.
 * The description (children) keeps Body/S secondary styling even without a title.
 */
export function Alert({
  tone = 'info',
  title,
  action,
  icon,
  role,
  className,
  children,
  ...props
}: AlertProps) {
  const styles = TONE_STYLES[tone]
  const { Glyph } = styles

  return (
    <div
      role={role ?? (tone === 'danger' ? 'alert' : 'status')}
      className={cn(
        'flex items-start gap-3 rounded-md border-2 px-5 py-4',
        styles.container,
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn('inline-flex size-6 shrink-0 [&>svg]:size-full', styles.icon)}
      >
        {icon ?? <Glyph />}
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {hasContent(title) && <p className="typo-label-l text-text-primary">{title}</p>}
        {hasContent(children) && <div className="typo-body-s text-text-secondary">{children}</div>}
        {hasContent(action) && <div>{action}</div>}
      </div>
    </div>
  )
}
