import { Navigate, Outlet } from 'react-router-dom'
import type { AuthUser } from '@/types/auth'

interface ModeratorRouteProps {
  user: AuthUser | null
}

export function ModeratorRoute({ user }: ModeratorRouteProps) {
  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.platform_role !== 'moderator') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
