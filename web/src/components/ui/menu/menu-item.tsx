import { useState } from 'react'
import type {
  ComponentPropsWithoutRef,
  ElementType,
  FocusEvent,
  MouseEvent,
  PointerEvent,
  ReactNode,
} from 'react'

import { cn } from '@/utils'

import { useMenuContext } from './menu-context'

interface MenuItemOwnProps<E extends ElementType> {
  /** Element or component to render, e.g. react-router `Link`. Default `button`. */
  as?: E
  /** Leading icon, rendered in a 20px `aria-hidden` slot. */
  icon?: ReactNode
  /**
   * Single-choice state (e.g. current language). When set (true or false) the
   * item becomes `role="menuitemradio"` with `aria-checked`; when omitted it is
   * a plain `role="menuitem"`.
   */
  selected?: boolean
  /** Destructive action styling. */
  danger?: boolean
  /** Sets `aria-disabled`; skipped by the keyboard and does not call `onSelect`. */
  disabled?: boolean
  /** Called on click, Enter or Space, before the menu closes. */
  onSelect?: (event: MouseEvent<HTMLElement>) => void
  /** Runs after `onSelect`, before `Menu` closes. Not called when `disabled`. */
  onClick?: (event: MouseEvent<HTMLElement>) => void
  onFocus?: (event: FocusEvent<HTMLElement>) => void
  onBlur?: (event: FocusEvent<HTMLElement>) => void
  /** Runs before the menu's hover-to-focus handling. */
  onPointerMove?: (event: PointerEvent<HTMLElement>) => void
  onPointerLeave?: (event: PointerEvent<HTMLElement>) => void
  className?: string
  /** Item label. */
  children?: ReactNode
}

/**
 * Event handlers the menu needs are chained (own props above). The menu manages
 * `role`, `tabIndex`, `aria-checked` and `aria-disabled`: use `selected` and
 * `disabled` instead. `role` and `tabIndex` are rejected by TypeScript; the
 * aria-* ones still type-check (TS does not check hyphenated JSX names) but are
 * overridden at runtime.
 */
export type MenuItemProps<E extends ElementType = 'button'> = MenuItemOwnProps<E> &
  Omit<
    ComponentPropsWithoutRef<E>,
    keyof MenuItemOwnProps<E> | 'role' | 'tabIndex' | 'aria-checked' | 'aria-disabled'
  >

const BASE_CLASSES =
  'flex h-11 w-full items-center gap-3 rounded-sm px-4 text-left typo-body-m outline-none transition-colors focus-visible:shadow-focus-ring motion-reduce:transition-none'

// cn() does not merge conflicting classes, so each state owns its full set.
const STATE_CLASSES = {
  default: 'cursor-pointer text-text-primary hover:bg-bg-subtle data-active:bg-bg-subtle',
  selected: 'cursor-pointer bg-bg-accent-subtle text-text-brand',
  danger: 'cursor-pointer text-text-danger hover:bg-bg-subtle data-active:bg-bg-subtle',
  // ASSUMPTION: Figma has no Disabled state for MenuItem; disabled colour and
  // no hover are our choice until design adds one.
  disabled: 'cursor-not-allowed text-text-disabled',
} as const

const ICON_CLASSES = {
  default: 'text-icon-primary',
  selected: 'text-icon-brand',
  // Danger and disabled icons follow the text colour (currentColor).
  danger: '',
  disabled: '',
} as const

/**
 * Dropdown menu item. Render it anywhere inside `Menu` (fragments and
 * `role="none"` wrappers are fine); `Menu` provides keyboard navigation, focus
 * and closing on select through context. Outside a `Menu` it renders as a
 * plain item without navigation.
 */
export function MenuItem<E extends ElementType = 'button'>({
  as,
  icon,
  selected,
  danger = false,
  disabled = false,
  onSelect,
  onClick,
  onFocus,
  onBlur,
  onPointerMove,
  onPointerLeave,
  className,
  children,
  ...props
}: MenuItemProps<E>) {
  const Component: ElementType = as ?? 'button'
  const state = disabled ? 'disabled' : selected ? 'selected' : danger ? 'danger' : 'default'
  const isRadio = selected !== undefined
  const navigation = useMenuContext()?.getItemProps({ disabled })
  // Active = focused: keyboard roving focus and pointer hover both move focus here.
  const [isFocused, setIsFocused] = useState(false)

  function handleClick(event: MouseEvent<HTMLElement>) {
    if (disabled) {
      event.preventDefault()
    } else {
      onSelect?.(event)
      onClick?.(event)
    }
    navigation?.onClick(event)
  }

  function handleFocus(event: FocusEvent<HTMLElement>) {
    setIsFocused(true)
    onFocus?.(event)
  }

  function handleBlur(event: FocusEvent<HTMLElement>) {
    setIsFocused(false)
    onBlur?.(event)
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    onPointerMove?.(event)
    navigation?.onPointerMove(event)
  }

  function handlePointerLeave(event: PointerEvent<HTMLElement>) {
    onPointerLeave?.(event)
    navigation?.onPointerLeave(event)
  }

  return (
    <Component
      {...(Component === 'button' ? { type: 'button' } : {})}
      {...props}
      {...navigation}
      data-active={isFocused ? '' : undefined}
      role={isRadio ? 'menuitemradio' : 'menuitem'}
      aria-checked={isRadio ? selected : undefined}
      aria-disabled={disabled || undefined}
      onClick={handleClick}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(BASE_CLASSES, STATE_CLASSES[state], className)}
    >
      {icon && (
        <span
          aria-hidden="true"
          className={cn(
            'inline-flex size-5 shrink-0 items-center justify-center [&>svg]:size-5',
            ICON_CLASSES[state],
          )}
        >
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">{children}</span>
      {selected && (
        // TODO: swap for lucide-react `Check` (size 18) once task 1.2 adds lucide-react.
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4.5 shrink-0 text-icon-brand"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      )}
    </Component>
  )
}
