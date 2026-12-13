import { Navigate, Outlet } from 'react-router-dom'
import type { AuthUser } from '@/types/auth'

interface ProtectedRouteProps {
  user: AuthUser | null
}

export function ProtectedRoute({ user }: ProtectedRouteProps) {
  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
