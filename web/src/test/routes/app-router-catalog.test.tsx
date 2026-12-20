import { render, screen, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { AuthProvider } from '@/context'
import { AppRouter } from '@/routes'

jest.mock('@/pages/events-catalog-page', () => ({
  EventsCatalogPage: () => <div>Events Catalog</div>,
}))

jest.mock('@/pages/event-details-page', () => ({
  EventDetailsPage: () => <div>Event Details</div>,
}))

function LocationProbe() {
  const location = useLocation()
  return <div data-testid="pathname">{location.pathname}</div>
}

function renderAt(path: string) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <AppRouter user={null} />
        <LocationProbe />
      </MemoryRouter>
    </AuthProvider>,
  )
}

function eventsNavLink() {
  const nav = screen.getByRole('navigation', { name: 'Головна навігація' })
  return within(nav).getByRole('link', { name: 'Події' })
}

describe('AppRouter catalog routing', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renders the catalog at / without redirecting', () => {
    renderAt('/')

    expect(screen.getByTestId('pathname')).toHaveTextContent('/')
    expect(screen.getByText('Events Catalog')).toBeInTheDocument()
  })

  it('renders the catalog at /events without redirecting', () => {
    renderAt('/events')

    expect(screen.getByTestId('pathname')).toHaveTextContent('/events')
    expect(screen.getByText('Events Catalog')).toBeInTheDocument()
  })

  it.each(['/', '/events', '/events/1'])(
    'marks «Події» active with the dot and aria-current on %s',
    (path) => {
      renderAt(path)

      const link = eventsNavLink()
      expect(link).toHaveClass('text-brand')
      expect(link).toHaveAttribute('aria-current', 'page')
      expect(link.querySelector('span')).toHaveClass('bg-accent', 'rounded-full')
    },
  )

  it('does not mark «Події» active on other pages', () => {
    renderAt('/organizations')

    const link = eventsNavLink()
    expect(link).toHaveClass('text-ink-900')
    expect(link).not.toHaveAttribute('aria-current')
    expect(link.querySelector('span')).not.toBeInTheDocument()
  })
})
