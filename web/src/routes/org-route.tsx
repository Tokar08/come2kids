import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { Alert, Button } from '@/components/ui'
import { orgFeedbackService } from '@/services'
import type { AuthUser, OrgRole } from '@/types'

export interface OrgRouteProps {
  user: AuthUser | null
  allowedRoles?: readonly OrgRole[]
  redirectTo?: string
}

interface MembershipState {
  userId: number | null
  roles: OrgRole[] | null
  error: boolean
}

function hasRequiredRole(roles: readonly OrgRole[], allowedRoles?: readonly OrgRole[]): boolean {
  if (roles.length === 0) {
    return false
  }

  if (allowedRoles !== undefined) {
    return roles.some((role) => allowedRoles.includes(role))
  }

  return true
}

export function OrgRoute({ user, allowedRoles, redirectTo = '/' }: OrgRouteProps) {
  const { t } = useTranslation()
  const location = useLocation()
  const userId = user?.id ?? null

  const [membershipState, setMembershipState] = useState<MembershipState>({
    userId: null,
    roles: null,
    error: false,
  })
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    if (userId === null) {
      return
    }

    let isCancelled = false
    const controller = new AbortController()

    void orgFeedbackService
      .myOrganizations({ signal: controller.signal })
      .then((response) => {
        if (isCancelled) return
        const roles = response.data.map((membership) => membership.role)
        setMembershipState({ userId, roles, error: false })
      })
      .catch(() => {
        if (isCancelled) return
        setMembershipState({ userId, roles: null, error: true })
      })

    return () => {
      isCancelled = true
      controller.abort()
    }
  }, [userId, retryCount])

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  const isLoading = membershipState.userId !== user.id

  if (isLoading) {
    return (
      <div
        role="status"
        className="flex min-h-40 items-center justify-center px-4 py-12 typo-body-m text-text-muted"
      >
        {t('states.loading')}
      </div>
    )
  }

  if (membershipState.error || membershipState.roles === null) {
    const handleRetry = () => {
      setMembershipState({ userId: null, roles: null, error: false })
      setRetryCount((prev) => prev + 1)
    }

    return (
      <div className="mx-auto max-w-120 px-4 py-12">
        <Alert tone="danger" title={t('states.error')}>
          <Button variant="ghost" size="m" className="-ml-4" onClick={handleRetry}>
            {t('actions.retry')}
          </Button>
        </Alert>
      </div>
    )
  }

  if (!hasRequiredRole(membershipState.roles, allowedRoles)) {
    return <Navigate to={redirectTo} replace />
  }

  return <Outlet />
}
