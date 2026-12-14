import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { AuthUser } from '@/types/auth'

interface ModeratorRouteProps {
  user: AuthUser | null
}

export function ModeratorRoute({ user }: ModeratorRouteProps) {
  const location = useLocation()
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (user.platform_role !== 'moderator') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
