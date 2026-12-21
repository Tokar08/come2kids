import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/utils'

export interface HeaderNavItem {
  label: string
  href: string
  activeOn?: string[]
}

export interface HeaderNavProps {
  items: HeaderNavItem[]
  ariaLabel: string
}

export function HeaderNav({ items, ariaLabel }: HeaderNavProps) {
  const { pathname } = useLocation()

  function isItemActive(item: HeaderNavItem): boolean {
    const paths = item.activeOn ?? [item.href]
    return paths.some((path) => pathname === path || pathname.startsWith(`${path}/`))
  }

  return (
    <nav aria-label={ariaLabel} className="flex items-center gap-8">
      {items.map((item) => {
        const active = isItemActive(item)
        return (
          <Link
            key={item.href}
            to={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'relative text-base font-semibold leading-[1.4] focus-visible:rounded-sm focus-visible:shadow-focus-ring',
              active ? 'text-brand' : 'text-ink-900 hover:text-brand',
            )}
          >
            {item.label}
            {active && (
              <span className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent" />
            )}
          </Link>
        )
      })}
    </nav>
  )
}
