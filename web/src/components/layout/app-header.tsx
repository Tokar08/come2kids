import { HeaderActions } from './header-actions'
import type { HeaderActionsProps } from './header-actions'
import { HeaderNav } from './header-nav'
import type { HeaderNavItem } from './header-nav'
import { Logo } from './logo'

export interface AppHeaderProps extends HeaderActionsProps {
  logoAriaLabel: string
  logoInkText: string
  logoVioletText: string
  navAriaLabel: string
  navItems: HeaderNavItem[]
}

export function AppHeader({
  logoAriaLabel,
  logoInkText,
  logoVioletText,
  navAriaLabel,
  navItems,
  ...actionsProps
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-[88px] border-b-2 border-ink-200 bg-surface">
      <div className="mx-auto flex h-full max-w-[1440px] items-center gap-12 px-[120px] py-4">
        <Logo
          ariaLabel={logoAriaLabel}
          inkText={logoInkText}
          violetText={logoVioletText}
          className="text-[32px]"
        />
        <HeaderNav items={navItems} ariaLabel={navAriaLabel} />
        <HeaderActions {...actionsProps} />
      </div>
    </header>
  )
}
