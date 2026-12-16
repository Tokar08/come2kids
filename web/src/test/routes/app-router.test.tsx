import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AppRouter } from '@/routes'
import type { AuthUser } from '@/types'
import { AuthProvider } from '@/context'

jest.mock('@/pages/home-page', () => ({
  HomePage: () => <div>Home Page</div>,
}))

const regularUser: AuthUser = {
  id: 1,
  email: 'user@demo.com',
  platform_role: 'user',
}

const moderatorUser: AuthUser = {
  id: 2,
  email: 'moderator@come2kids.dev',
  platform_role: 'moderator',
}

function renderWithRouter(initialPath: string, user: AuthUser | null) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <AppRouter user={user} />
      </MemoryRouter>
    </AuthProvider>,
  )
}
describe('AppRouter', () => {
  it('allows guest to visit login page', () => {
    renderWithRouter('/login', null)
    expect(screen.getByText('Вхід')).toBeInTheDocument()
  })

  it('redirects guest from protected route to login', () => {
    renderWithRouter('/profile', null)
    expect(screen.getByText('Вхід')).toBeInTheDocument()
  })

  it('redirects guest from moderation route to login', () => {
    renderWithRouter('/moderation', null)
    expect(screen.getByText('Вхід')).toBeInTheDocument()
  })

  it('redirects authenticated user from guest route to home', () => {
    renderWithRouter('/login', regularUser)
    expect(screen.getByText('Home Page')).toBeInTheDocument()
  })

  it('allows authenticated user to visit protected route', () => {
    renderWithRouter('/profile', regularUser)
    expect(screen.getByText('Профіль')).toBeInTheDocument()
  })

  it('redirects regular user from moderation route to home', () => {
    renderWithRouter('/moderation', regularUser)
    expect(screen.getByText('Home Page')).toBeInTheDocument()
  })

  it('allows moderator to visit moderation route', () => {
    renderWithRouter('/moderation', moderatorUser)
    expect(screen.getByText('Панель модерації')).toBeInTheDocument()
  })

  it('shows 404 page for unknown routes', () => {
    renderWithRouter('/unknown-page', null)
    expect(screen.getByText('404')).toBeInTheDocument()
  })
})
