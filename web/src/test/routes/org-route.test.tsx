import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { OrgRoute, type OrgRouteProps } from '@/routes'
import type { AuthUser } from '@/types'

const regularUser: AuthUser = {
  id: 1,
  email: 'user@example.com',
  platform_role: 'user',
}

const organizerUser: AuthUser = {
  id: 2,
  email: 'organizer@example.com',
  platform_role: 'organizer',
}

const ownerUser: AuthUser = {
  id: 3,
  email: 'owner@example.com',
  platform_role: 'organizer',
  organization_role: 'owner',
}

const managerUser: AuthUser = {
  id: 4,
  email: 'manager@example.com',
  platform_role: 'user',
  organization_role: 'manager',
}

const moderatorUser: AuthUser = {
  id: 5,
  email: 'moderator@example.com',
  platform_role: 'moderator',
}

function LocationDisplay() {
  const location = useLocation()
  const state = location.state as { from?: { pathname?: string } } | null

  return (
    <div>
      <span data-testid="location">{`${location.pathname}${location.search}`}</span>
      <span data-testid="from">{state?.from?.pathname ?? ''}</span>
    </div>
  )
}

function renderOrgRoute(props: OrgRouteProps, initialPath = '/org/events') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route element={<OrgRoute {...props} />}>
          <Route path="/org/events" element={<div>Org Events</div>} />
          <Route path="/org/managers" element={<div>Org Managers</div>} />
        </Route>
        <Route path="/login" element={<LocationDisplay />} />
        <Route path="/org" element={<LocationDisplay />} />
        <Route path="/" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('OrgRoute', () => {
  it('redirects guests to /login and preserves the attempted path', () => {
    renderOrgRoute({ user: null }, '/org/events')

    expect(screen.getByTestId('location')).toHaveTextContent('/login')
    expect(screen.getByTestId('from')).toHaveTextContent('/org/events')
  })

  it('redirects regular users without an organization role to root', () => {
    renderOrgRoute({ user: regularUser })

    expect(screen.getByTestId('location')).toHaveTextContent('/')
  })

  it('redirects moderators without an organization role to root', () => {
    renderOrgRoute({ user: moderatorUser })

    expect(screen.getByTestId('location')).toHaveTextContent('/')
  })

  it('allows users with organizer platform_role when allowedRoles is not set', () => {
    renderOrgRoute({ user: organizerUser })

    expect(screen.getByText('Org Events')).toBeInTheDocument()
  })

  it('allows users with manager organization_role even when platform_role is user', () => {
    renderOrgRoute({ user: managerUser })

    expect(screen.getByText('Org Events')).toBeInTheDocument()
  })

  it('allows matching organization_role when allowedRoles is specified', () => {
    renderOrgRoute({ user: ownerUser, allowedRoles: ['owner'] }, '/org/managers')

    expect(screen.getByText('Org Managers')).toBeInTheDocument()
  })

  it('redirects non-matching organization_role when allowedRoles is specified', () => {
    renderOrgRoute(
      { user: managerUser, allowedRoles: ['owner'], redirectTo: '/org' },
      '/org/managers',
    )

    expect(screen.getByTestId('location')).toHaveTextContent('/org')
  })

  it('redirects organizer without explicit organization_role when allowedRoles is specified', () => {
    renderOrgRoute({ user: organizerUser, allowedRoles: ['owner'] }, '/org/managers')

    expect(screen.getByTestId('location')).toHaveTextContent('/')
  })
})
