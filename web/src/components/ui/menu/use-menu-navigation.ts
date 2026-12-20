import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { FocusEvent, KeyboardEvent, MouseEvent, PointerEvent, RefObject } from 'react'

/**
 * Where focus goes once the list opens: the first/last enabled item, a given
 * item position, or the list container itself (no item highlighted).
 */
type FocusTarget = 'first' | 'last' | 'list' | number

/** Marker attribute set by `getItemProps`; navigation order is DOM order of these elements. */
const ITEM_ATTRIBUTE = 'data-menu-navigation-item'

export interface UseMenuNavigationOptions {
  /** Whether the list is open. The hook never owns this state. */
  open: boolean
  /** Called with the requested open state (trigger, item select, Esc, Tab, outside click). */
  onOpenChange: (open: boolean) => void
  /** Wrap from last to first item (and back) on ArrowDown/ArrowUp. Default `true`. */
  loop?: boolean
  /**
   * Position (in DOM order) of the item to focus when the list opens, e.g. the
   * selected option of a select. Falls back to the first enabled item (last for
   * ArrowUp) when it is missing or disabled.
   */
  initialIndex?: number
}

export interface MenuNavigationItemOptions {
  /** Disabled items get `aria-disabled`, are skipped by the keyboard and do not select. */
  disabled?: boolean
  /** Called when the item is activated (click, Enter, Space), before the list closes. */
  onSelect?: (event: MouseEvent<HTMLElement>) => void
}

export interface MenuNavigationTriggerProps {
  id: string
  ref: (element: HTMLElement | null) => void
  'aria-expanded': boolean
  'aria-controls': string | undefined
  onClick: (event: MouseEvent<HTMLElement>) => void
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void
  onBlur: (event: FocusEvent<HTMLElement>) => void
}

export interface MenuNavigationListProps {
  id: string
  ref: (element: HTMLElement | null) => void
  tabIndex: -1
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void
  onFocus: (event: FocusEvent<HTMLElement>) => void
  onBlur: (event: FocusEvent<HTMLElement>) => void
}

export interface MenuNavigationItemProps {
  tabIndex: -1
  'aria-disabled': true | undefined
  'data-menu-navigation-item': ''
  /** Present (empty string) on the item that currently has focus; style it like hover. */
  'data-active': '' | undefined
  onClick: (event: MouseEvent<HTMLElement>) => void
  onPointerMove: (event: PointerEvent<HTMLElement>) => void
  onPointerLeave: (event: PointerEvent<HTMLElement>) => void
}

export interface UseMenuNavigationResult {
  /** DOM-order position of the focused item, `-1` when none (closed, or the list has focus). */
  activeIndex: number
  /** Moves real DOM focus to the item at DOM-order `index` (`-1` focuses the list container). */
  setActiveIndex: (index: number) => void
  /** Generated ids, handy for `aria-labelledby` on the list. */
  triggerId: string
  listId: string
  triggerRef: RefObject<HTMLElement | null>
  listRef: RefObject<HTMLElement | null>
  /** Spread on the trigger. Add `aria-haspopup` yourself (`"menu"`, `"listbox"`, ...). */
  getTriggerProps: () => MenuNavigationTriggerProps
  /** Spread on the list. Add `role` yourself (`"menu"`, `"listbox"`, ...). */
  getListProps: () => MenuNavigationListProps
  /**
   * Spread on each item. Add `role` (and `aria-checked`/`aria-selected`) yourself.
   * `index` is the item's DOM-order position and only drives `data-active`;
   * pass `-1` if the item tracks its active state itself (e.g. from focus).
   */
  getItemProps: (index: number, options?: MenuNavigationItemOptions) => MenuNavigationItemProps
}

function isEnabled(element: HTMLElement | undefined): boolean {
  return element !== undefined && element.getAttribute('aria-disabled') !== 'true'
}

/** Next enabled position after `from` in `step` direction, or `-1`. */
function findEnabled(
  items: readonly HTMLElement[],
  from: number,
  step: 1 | -1,
  loop: boolean,
): number {
  const count = items.length
  let index = from
  for (let visited = 0; visited < count; visited += 1) {
    index += step
    if (index < 0 || index >= count) {
      if (!loop) return -1
      index = (index + count) % count
    }
    if (isEnabled(items[index])) return index
  }
  return -1
}

function resolveTarget(items: readonly HTMLElement[], target: Exclude<FocusTarget, 'list'>) {
  if (typeof target === 'number' && isEnabled(items[target])) return target
  if (target === 'last') return findEnabled(items, items.length, -1, false)
  return findEnabled(items, -1, 1, false)
}

/**
 * Role-agnostic keyboard and focus behaviour for a trigger + popup list
 * (dropdown menu, listbox select). It returns prop getters; the caller sets
 * roles and ARIA state that depend on the pattern.
 *
 * Items are the elements spread with `getItemProps` inside the list, in DOM
 * order, looked up when a key is pressed. Nothing has to be registered or
 * counted, so items may sit in fragments, wrappers or be rendered conditionally.
 *
 * - Trigger: Enter/Space (via click) and ArrowDown open on `initialIndex` or
 *   the first enabled item, ArrowUp opens on the last one. A pointer click
 *   opens with focus on `initialIndex` or the list container.
 * - List: ArrowDown/ArrowUp (wrapping when `loop`), Home/End, disabled items
 *   skipped; Enter/Space click the focused item (onSelect, then close and
 *   return focus to the trigger); Esc closes and returns focus; Tab closes and
 *   lets the browser move focus on from the trigger (no focus trap).
 * - Mousedown outside trigger and list closes without moving focus. Focus
 *   moving to an element outside both (focusout) closes too; Esc on the
 *   trigger closes and keeps focus there.
 * - Roving focus: items have `tabIndex=-1` and receive real DOM focus.
 */
export function useMenuNavigation({
  open,
  onOpenChange,
  loop = true,
  initialIndex,
}: UseMenuNavigationOptions): UseMenuNavigationResult {
  const baseId = useId()
  const triggerId = `${baseId}-trigger`
  const listId = `${baseId}-list`

  const triggerRef = useRef<HTMLElement | null>(null)
  const listRef = useRef<HTMLElement | null>(null)
  const pendingFocusRef = useRef<FocusTarget | null>(null)
  const [focusedIndex, setFocusedIndex] = useState(-1)
  const activeIndex = open ? focusedIndex : -1

  const setTriggerRef = useCallback((element: HTMLElement | null) => {
    triggerRef.current = element
  }, [])
  const setListRef = useCallback((element: HTMLElement | null) => {
    listRef.current = element
  }, [])

  // Call only from effects and event handlers, never during render.
  const getItems = useCallback((): HTMLElement[] => {
    const list = listRef.current
    return list ? Array.from(list.querySelectorAll<HTMLElement>(`[${ITEM_ATTRIBUTE}]`)) : []
  }, [])

  // Move focus into the list once it has rendered after opening.
  useEffect(() => {
    if (!open) return
    const target = pendingFocusRef.current
    pendingFocusRef.current = null
    if (target === null) return
    if (target === 'list') {
      listRef.current?.focus()
      return
    }
    const items = getItems()
    const index = resolveTarget(items, target)
    if (index >= 0) {
      items[index].focus()
    } else {
      listRef.current?.focus()
    }
  }, [open, getItems])

  // Click outside closes without stealing focus.
  useEffect(() => {
    if (!open) return
    function handleMouseDown(event: globalThis.MouseEvent) {
      const target = event.target as Node | null
      if (target && (triggerRef.current?.contains(target) || listRef.current?.contains(target))) {
        return
      }
      setFocusedIndex(-1)
      onOpenChange(false)
    }
    document.addEventListener('mousedown', handleMouseDown)
    return () => document.removeEventListener('mousedown', handleMouseDown)
  }, [open, onOpenChange])

  function openWith(target: FocusTarget) {
    pendingFocusRef.current = target
    onOpenChange(true)
    // A controlled parent may ignore the request. React commits (and runs the
    // focus effect) synchronously for user input, so anything still pending on
    // the next task was not honoured; drop it so a later open is not affected.
    window.setTimeout(() => {
      if (pendingFocusRef.current === target) pendingFocusRef.current = null
    }, 0)
  }

  function isInside(node: EventTarget | null): boolean {
    return (
      node instanceof Node &&
      Boolean(triggerRef.current?.contains(node) || listRef.current?.contains(node))
    )
  }

  // Focus moved to another element outside trigger and list. A null
  // relatedTarget (window blur, Safari not focusing clicked buttons, removed
  // item) is ignored; outside pointer presses are handled by mousedown.
  function handleFocusOut(event: FocusEvent<HTMLElement>) {
    if (open && event.relatedTarget !== null && !isInside(event.relatedTarget)) close(false)
  }

  function close(returnFocus: boolean) {
    pendingFocusRef.current = null
    setFocusedIndex(-1)
    onOpenChange(false)
    if (returnFocus) triggerRef.current?.focus()
  }

  function focusIndex(index: number) {
    const item = index >= 0 ? getItems()[index] : undefined
    if (item) {
      item.focus()
    } else {
      listRef.current?.focus()
    }
  }

  function getTriggerProps(): MenuNavigationTriggerProps {
    return {
      id: triggerId,
      ref: setTriggerRef,
      'aria-expanded': open,
      'aria-controls': open ? listId : undefined,
      onClick(event) {
        if (open) {
          close(false)
          return
        }
        // detail === 0: click synthesised by Enter/Space on the trigger.
        const keyboard = event.detail === 0
        openWith(initialIndex ?? (keyboard ? 'first' : 'list'))
      },
      onBlur: handleFocusOut,
      onKeyDown(event) {
        if (event.key === 'Escape' && open) {
          event.preventDefault()
          event.stopPropagation()
          close(true)
          return
        }
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
        event.preventDefault()
        const target = initialIndex ?? (event.key === 'ArrowDown' ? 'first' : 'last')
        if (open) {
          focusIndex(resolveTarget(getItems(), target))
        } else {
          openWith(target)
        }
      },
    }
  }

  function getListProps(): MenuNavigationListProps {
    return {
      id: listId,
      ref: setListRef,
      tabIndex: -1,
      onFocus(event) {
        setFocusedIndex(getItems().indexOf(event.target))
      },
      onBlur: handleFocusOut,
      onKeyDown(event) {
        const items = getItems()
        const current = items.indexOf(event.target as HTMLElement)
        switch (event.key) {
          case 'ArrowDown':
          case 'ArrowUp': {
            event.preventDefault()
            const step = event.key === 'ArrowDown' ? 1 : -1
            // From the list container (no item focused) go to the first/last
            // enabled item, independent of `loop`.
            const next =
              current < 0
                ? findEnabled(items, step === 1 ? -1 : items.length, step, false)
                : findEnabled(items, current, step, loop)
            if (next >= 0) items[next].focus()
            break
          }
          case 'Home':
          case 'End': {
            event.preventDefault()
            const edge =
              event.key === 'Home'
                ? findEnabled(items, -1, 1, false)
                : findEnabled(items, items.length, -1, false)
            if (edge >= 0) items[edge].focus()
            break
          }
          case 'Escape':
            event.preventDefault()
            event.stopPropagation()
            close(true)
            break
          case 'Tab':
            // Focus the trigger first so the browser's Tab moves on from it.
            close(true)
            break
          case 'Enter':
          case ' ': {
            if (current >= 0) {
              // One code path for buttons and links: the item's click handler.
              event.preventDefault()
              items[current].click()
            }
            break
          }
        }
      },
    }
  }

  function getItemProps(
    index: number,
    { disabled = false, onSelect }: MenuNavigationItemOptions = {},
  ): MenuNavigationItemProps {
    return {
      tabIndex: -1,
      'aria-disabled': disabled || undefined,
      [ITEM_ATTRIBUTE]: '',
      'data-active': index >= 0 && activeIndex === index ? '' : undefined,
      onClick(event) {
        if (disabled) {
          event.preventDefault()
          return
        }
        onSelect?.(event)
        close(true)
      },
      onPointerMove(event) {
        if (disabled || event.currentTarget === document.activeElement) return
        event.currentTarget.focus()
      },
      onPointerLeave(event) {
        if (event.currentTarget === document.activeElement) listRef.current?.focus()
      },
    }
  }

  return {
    activeIndex,
    setActiveIndex: focusIndex,
    triggerId,
    listId,
    triggerRef,
    listRef,
    getTriggerProps,
    getListProps,
    getItemProps,
  }
}
