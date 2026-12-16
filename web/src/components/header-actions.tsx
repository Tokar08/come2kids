import { NavLink } from 'react-router-dom'
import { LocaleMenu } from '@/components/locale-menu'
import { UserMenu } from '@/components/user-menu'
import { useAuth } from '@/context'

const LOGIN_LINK_CLASS =
  'rounded-full border border-brand px-5 py-2 font-heading text-base font-medium leading-none text-brand hover:bg-brand-subtle focus-visible:rounded-full focus-visible:shadow-focus-ring'
const REGISTER_LINK_CLASS =
  'rounded-full bg-accent px-5 py-2 font-heading text-base font-medium leading-none text-on-accent hover:bg-accent-hover focus-visible:rounded-full focus-visible:shadow-focus-ring'

export function HeaderActions() {
  const { user } = useAuth()

  if (!user) {
    return (
      <div className="ml-auto flex items-center gap-4">
        <LocaleMenu />
        <NavLink to="/login" className={LOGIN_LINK_CLASS}>
          Увійти
        </NavLink>
        <NavLink to="/register" className={REGISTER_LINK_CLASS}>
          Реєстрація
        </NavLink>
      </div>
    )
  }

  return (
    <div className="ml-auto flex items-center gap-4">
      <LocaleMenu />
      {user.platform_role === 'moderator' && (
        <span className="rounded-full bg-brand-subtle px-3 py-1 text-xs font-semibold text-brand">
          • Модератор
        </span>
      )}
      {user.platform_role === 'organizer' && (
        <NavLink
          to="/organizations/my"
          className="font-heading text-base font-medium leading-none text-brand hover:text-brand-hover focus-visible:rounded-sm focus-visible:shadow-focus-ring"
        >
          Моя організація
        </NavLink>
      )}
      <UserMenu />
    </div>
  )
}
