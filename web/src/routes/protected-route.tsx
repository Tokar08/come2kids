import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { AuthUser } from '@/types/auth'

interface ProtectedRouteProps {
  user: AuthUser | null
}

export function ProtectedRoute({ user }: ProtectedRouteProps) {
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
