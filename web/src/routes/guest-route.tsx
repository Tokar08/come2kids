import { Navigate, Outlet } from 'react-router-dom'
import type { AuthUser } from '@/types/auth'

interface GuestRouteProps {
  user: AuthUser | null
}

export function GuestRoute({ user }: GuestRouteProps) {
  if (user) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
