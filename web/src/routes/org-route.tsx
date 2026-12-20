import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { AuthUser, OrgRole } from '@/types'

export interface OrgRouteProps {
  user: AuthUser | null
  /** Restricts access to specific organization roles (e.g. `['owner']`). */
  allowedRoles?: readonly OrgRole[]
  /** Fallback path when an authenticated user lacks the required organization role. */
  redirectTo?: string
}

function hasOrganizationAccess(user: AuthUser, allowedRoles?: readonly OrgRole[]): boolean {
  if (allowedRoles !== undefined) {
    return user.organization_role != null && allowedRoles.includes(user.organization_role)
  }

  return (
    user.platform_role === 'organizer' ||
    user.organization_role === 'owner' ||
    user.organization_role === 'manager'
  )
}

export function OrgRoute({ user, allowedRoles, redirectTo = '/' }: OrgRouteProps) {
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (!hasOrganizationAccess(user, allowedRoles)) {
    return <Navigate to={redirectTo} replace />
  }

  return <Outlet />
}
