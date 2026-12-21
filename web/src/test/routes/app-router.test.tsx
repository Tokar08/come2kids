import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AppRouter } from '@/routes'
import { orgFeedbackService } from '@/services'
import type { AuthUser } from '@/types'
import { AuthProvider } from '@/context'
import { ToastProvider } from '@/components'

// Moderation pages load queues on mount; routing tests only need empty pages.
jest.mock('@/services/moderation-service', () => {
  const emptyPage = () =>
    Promise.resolve({
      data: [],
      pagination: { page: 1, pageSize: 20, totalCount: 0, totalPages: 0 },
    })
  return {
    moderationService: new Proxy({}, { get: () => emptyPage }),
    questionsService: new Proxy({}, { get: () => emptyPage }),
  }
})

jest.mock('@/pages/events-catalog-page', () => ({
  EventsCatalogPage: () => <div>Events Catalog</div>,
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
      <ToastProvider closeLabel="Закрити">
        <MemoryRouter initialEntries={[initialPath]}>
          <AppRouter user={user} />
        </MemoryRouter>
      </ToastProvider>
    </AuthProvider>,
  )
}

describe('AppRouter', () => {
  let myOrganizationsSpy: jest.SpyInstance

  beforeEach(() => {
    myOrganizationsSpy = jest
      .spyOn(orgFeedbackService, 'myOrganizations')
      .mockResolvedValue({ data: [] })
  })

  afterEach(() => {
    myOrganizationsSpy.mockRestore()
  })

  it('renders public pages for guests', () => {
    renderWithRouter('/organizations', null)
    expect(screen.getByRole('heading', { name: 'Організації' })).toBeInTheDocument()
  })

  it('allows guest to visit auth pages', () => {
    renderWithRouter('/login', null)
    expect(screen.getByRole('heading', { name: 'Вхід' })).toBeInTheDocument()
  })

  it('redirects guest from protected account route to login', () => {
    renderWithRouter('/account/profile', null)
    expect(screen.getByRole('heading', { name: 'Вхід' })).toBeInTheDocument()
  })

  it('redirects guest from protected org route to login', () => {
    renderWithRouter('/org/events', null)
    expect(screen.getByRole('heading', { name: 'Вхід' })).toBeInTheDocument()
  })

  it('redirects guest from moderation route to login', () => {
    renderWithRouter('/moderation', null)
    expect(screen.getByRole('heading', { name: 'Вхід' })).toBeInTheDocument()
  })

  it('redirects authenticated user from guest route to home', () => {
    renderWithRouter('/login', regularUser)
    expect(screen.getByText('Events Catalog')).toBeInTheDocument()
  })

  it('redirects /account to /account/profile for authenticated user', () => {
    renderWithRouter('/account', regularUser)
    expect(screen.getByRole('heading', { name: 'Профіль' })).toBeInTheDocument()
  })

  it('allows authenticated regular user to visit organization creation page', () => {
    renderWithRouter('/org/new', regularUser)
    expect(screen.getByRole('heading', { name: 'Створити організацію' })).toBeInTheDocument()
  })

  it('redirects user without organization membership from cabinet routes to home', async () => {
    renderWithRouter('/org/events/new', regularUser)
    expect(await screen.findByText('Events Catalog')).toBeInTheDocument()
  })

  it('allows organization member to visit organization cabinet routes', async () => {
    myOrganizationsSpy.mockResolvedValueOnce({
      data: [
        {
          role: 'owner',
          organization: {
            id: 1,
            slug: 'kids-club',
            status: 'approved',
            name: 'Kids Club',
            logo_url: null,
          },
        },
      ],
    })

    renderWithRouter('/org/events/new', regularUser)
    expect(await screen.findByRole('heading', { name: 'Редактор події' })).toBeInTheDocument()
  })

  it('redirects regular user from moderation route to home', () => {
    renderWithRouter('/moderation/logs', regularUser)
    expect(screen.getByText('Events Catalog')).toBeInTheDocument()
  })

  it('redirects /moderation to /moderation/organizations for moderator', () => {
    renderWithRouter('/moderation', moderatorUser)
    expect(screen.getByRole('heading', { name: 'Організації', level: 1 })).toBeInTheDocument()
  })

  it('allows moderator to visit moderation logs page', () => {
    renderWithRouter('/moderation/logs', moderatorUser)
    expect(screen.getByRole('heading', { name: 'Журнал дій' })).toBeInTheDocument()
  })

  it('shows 404 page for unknown routes', () => {
    renderWithRouter('/unknown-page', null)
    expect(screen.getByText('404')).toBeInTheDocument()
  })
})
