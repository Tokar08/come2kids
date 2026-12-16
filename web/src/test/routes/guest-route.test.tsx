import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { GuestRoute } from '@/routes/guest-route'
import type { AuthUser } from '@/types'

const mockUser: AuthUser = {
  id: 1,
  email: 'user@example.com',
  platform_role: 'user',
}

function LocationDisplay() {
  const location = useLocation()
  return <div data-testid="location">{`${location.pathname}${location.search}`}</div>
}

describe('GuestRoute', () => {
  it('redirects authenticated user to root when no origin is stored', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route element={<GuestRoute user={mockUser} />}>
            <Route path="/login" element={<div>Login</div>} />
          </Route>
          <Route path="/" element={<LocationDisplay />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByTestId('location')).toHaveTextContent('/')
  })

  it('restores the saved destination from location.state.from', () => {
    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: '/login',
            state: { from: { pathname: '/tickets', search: '?tab=active', hash: '' } },
          },
        ]}
      >
        <Routes>
          <Route element={<GuestRoute user={mockUser} />}>
            <Route path="/login" element={<div>Login</div>} />
          </Route>
          <Route path="/tickets" element={<LocationDisplay />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByTestId('location')).toHaveTextContent('/tickets?tab=active')
  })

  it('falls back to root for unsafe redirect targets', () => {
    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: '/login',
            state: { from: { pathname: '//evil.com', search: '', hash: '' } },
          },
        ]}
      >
        <Routes>
          <Route element={<GuestRoute user={mockUser} />}>
            <Route path="/login" element={<div>Login</div>} />
          </Route>
          <Route path="/" element={<LocationDisplay />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByTestId('location')).toHaveTextContent('/')
  })
})
