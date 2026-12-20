import { createContext, useContext } from 'react'

import type { MenuNavigationItemOptions, MenuNavigationItemProps } from './use-menu-navigation'

export interface MenuContextValue {
  /** Navigation props for one item; order comes from the DOM, so no index is needed. */
  getItemProps: (options: MenuNavigationItemOptions) => MenuNavigationItemProps
}

export const MenuContext = createContext<MenuContextValue | null>(null)

/** Navigation context of the closest `Menu`, or `null` outside a menu. */
export function useMenuContext(): MenuContextValue | null {
  return useContext(MenuContext)
}
