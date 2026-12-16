import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AppHeader } from '@/components'
import { useAuth } from '@/context'
import type { AuthUser } from '@/types'

jest.mock('@/context', () => ({
  useAuth: jest.fn(),
}))

const baseUser: AuthUser = {
  id: 1,
  email: 'olena@example.com',
  platform_role: 'user',
  first_name: 'Олена',
  last_name: 'Шевченко',
}
const organizerUser: AuthUser = { ...baseUser, id: 2, platform_role: 'organizer' }
const moderatorUser: AuthUser = { ...baseUser, id: 3, platform_role: 'moderator' }

function mockAuth(user: AuthUser | null) {
  jest.mocked(useAuth).mockReturnValue({
    user,
    isLoading: false,
    sessionError: null,
    login: jest.fn(),
    logout: jest.fn(),
    retrySession: jest.fn(),
  })
}

function renderHeader(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AppHeader />
    </MemoryRouter>,
  )
}

describe('AppHeader', () => {
  beforeEach(() => {
    localStorage.clear()
    jest.mocked(useAuth).mockReset()
  })

  it('renders the logo and the main navigation links', () => {
    mockAuth(null)
    renderHeader()

    expect(screen.getByAltText('Come2Kids')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Події' })).toHaveAttribute('href', '/events')
    expect(screen.getByRole('link', { name: 'Організації' })).toHaveAttribute(
      'href',
      '/organizations',
    )
    expect(screen.getByRole('link', { name: 'Q&A' })).toHaveAttribute('href', '/faq')
  })

  it('shows login and registration links and no user chip for guests', () => {
    mockAuth(null)
    renderHeader()

    expect(screen.getByRole('link', { name: 'Увійти' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Реєстрація' })).toHaveAttribute('href', '/register')
    expect(screen.queryByRole('button', { name: /Олена/ })).not.toBeInTheDocument()
  })

  it('shows the user chip with initials for an authenticated user', () => {
    mockAuth(baseUser)
    renderHeader()

    expect(screen.getByText('ОШ')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Олена/ })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Увійти' })).not.toBeInTheDocument()
  })

  it('shows the organization link for organizers', () => {
    mockAuth(organizerUser)
    renderHeader()

    expect(screen.getByRole('link', { name: 'Моя організація' })).toHaveAttribute(
      'href',
      '/organizations/my',
    )
  })

  it('shows the moderator badge instead of the organization link', () => {
    mockAuth(moderatorUser)
    renderHeader()

    expect(screen.getByText('• Модератор')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Моя організація' })).not.toBeInTheDocument()
  })

  it('marks the active nav link with a brand dot', () => {
    mockAuth(null)
    renderHeader('/events')

    const active = screen.getByRole('link', { name: 'Події' })
    const inactive = screen.getByRole('link', { name: 'Організації' })

    expect(active.className).toContain('text-brand')
    expect(active.querySelector('span')).toHaveClass('bg-brand')
    expect(inactive.className).toContain('text-ink-900')
    expect(inactive.querySelector('span')).toBeNull()
  })
})
