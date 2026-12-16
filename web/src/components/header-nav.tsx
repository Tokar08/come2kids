import { NavLink } from 'react-router-dom'
import { cn } from '@/utils'

const NAV_LINKS = [
  { label: 'Події', href: '/events' },
  { label: 'Організації', href: '/organizations' },
  { label: 'Q&A', href: '/faq' },
]

export function HeaderNav() {
  return (
    <nav aria-label="Головна навігація" className="flex items-center gap-8">
      {NAV_LINKS.map((link) => (
        <NavLink
          key={link.href}
          to={link.href}
          className={({ isActive }) =>
            cn(
              'relative text-base font-semibold leading-[1.4] focus-visible:rounded-sm focus-visible:shadow-focus-ring',
              isActive ? 'text-brand' : 'text-ink-900 hover:text-brand',
            )
          }
        >
          {({ isActive }) => (
            <>
              {link.label}
              {isActive && (
                <span className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-brand" />
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
