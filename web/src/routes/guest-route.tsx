import { Navigate, Outlet, useLocation, type Location } from 'react-router-dom'
import type { AuthUser } from '@/types'

interface GuestRouteProps {
  user: AuthUser | null
}

interface GuestLocationState {
  from?: Pick<Location, 'pathname' | 'search' | 'hash'>
}

function getRedirectTarget(state: unknown, currentPathname: string): string {
  const from = (state as GuestLocationState | null)?.from
  if (
    !from?.pathname ||
    !from.pathname.startsWith('/') ||
    from.pathname.startsWith('//') ||
    from.pathname === currentPathname
  ) {
    return '/'
  }

  return `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`
}

export function GuestRoute({ user }: GuestRouteProps) {
  const location = useLocation()

  if (user) {
    return <Navigate to={getRedirectTarget(location.state, location.pathname)} replace />
  }

  return <Outlet />
}
