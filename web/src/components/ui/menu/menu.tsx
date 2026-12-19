import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'

import { cn } from '@/utils'

import { MenuContext } from './menu-context'
import type { MenuContextValue } from './menu-context'
import { useMenuNavigation } from './use-menu-navigation'
import type { MenuNavigationTriggerProps } from './use-menu-navigation'

export type MenuAlign = 'start' | 'end'

export interface MenuTriggerProps extends MenuNavigationTriggerProps {
  'aria-haspopup': 'menu'
}

export interface MenuProps {
  /** Renders the trigger; spread the props onto a focusable element (usually a button). */
  trigger: (props: MenuTriggerProps) => ReactNode
  /** `MenuItem` elements; fragments, wrappers (e.g. `role="none"` groups) and conditional items are fine. */
  children?: ReactNode
  /** Panel edge aligned with the trigger. Default `'start'`. */
  align?: MenuAlign
  /** Controlled open state. */
  open?: boolean
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Extra panel classes. The panel is `w-max`; widen it with `min-w-*`
   * (cn() does not resolve conflicting `w-*` classes).
   */
  className?: string
  /** Accessible name of the menu. Defaults to `aria-labelledby` = the trigger. */
  'aria-label'?: string
  'aria-labelledby'?: string
}

const ALIGN_CLASSES: Record<MenuAlign, string> = {
  start: 'start-0',
  end: 'end-0',
}

const PANEL_CLASSES =
  'absolute top-full z-50 mt-2 flex w-max flex-col gap-1 rounded-md border-2 border-border-strong bg-bg-page p-2 shadow-elevation-2 outline-none transition-opacity duration-150 ease-out starting:opacity-0 motion-reduce:transition-none'

/**
 * Accessible dropdown menu (WAI-ARIA menu button pattern) built on
 * `useMenuNavigation`. Works controlled (`open` + `onOpenChange`) or
 * uncontrolled (`defaultOpen`).
 */
export function Menu({
  trigger,
  children,
  align = 'start',
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}: MenuProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
  const isControlled = openProp !== undefined
  const open = isControlled ? openProp : uncontrolledOpen

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next)
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange],
  )

  const { triggerId, getTriggerProps, getListProps, getItemProps } = useMenuNavigation({
    open,
    onOpenChange: handleOpenChange,
  })
  // Items track their active state from focus, so the DOM-order index is not needed (-1).
  const contextValue: MenuContextValue = {
    getItemProps: (options) => getItemProps(-1, options),
  }

  return (
    <div className="relative inline-block">
      {trigger({ ...getTriggerProps(), 'aria-haspopup': 'menu' })}
      {open && (
        <div
          {...getListProps()}
          role="menu"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy ?? (ariaLabel ? undefined : triggerId)}
          className={cn(PANEL_CLASSES, ALIGN_CLASSES[align], className)}
        >
          <MenuContext value={contextValue}>{children}</MenuContext>
        </div>
      )}
    </div>
  )
}
