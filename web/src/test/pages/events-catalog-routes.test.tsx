import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import {
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { AuthProvider } from '@/context'
import { i18n } from '@/i18n'
import { EventsCatalogPage } from '@/pages'
import { AppRouter } from '@/routes'
import { apiClient } from '@/services'

const futureDate = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString()

const eventsReply = {
  data: [
    {
      id: 101,
      title: 'Подія 101',
      time_zone: 'Europe/Kyiv',
      location_type: 'offline',
      address: 'вул. Хрещатик, 1',
      city: 'Київ',
      banner_url: null,
      status: 'published',
      reviews_count: 23,
      average_rating: 4.8,
      start_at: futureDate,
      end_at: futureDate,
      finished: false,
      category: { id: 1, slug: 'teatr', name: 'Театр' },
      organization: { id: 3, slug: 'svitlo', name: 'Театр «Світло»' },
    },
  ],
  pagination: { page: 1, pageSize: 6, totalCount: 1, totalPages: 1 },
}

const categoriesReply = {
  data: [{ id: 1, slug: 'teatr', name: 'Театр', events_count: 1 }],
}

const seen: InternalAxiosRequestConfig[] = []

const adapter: AxiosAdapter = (config) => {
  seen.push(config)
  const data = config.url === '/api/v1/categories' ? categoriesReply : eventsReply
  const response: AxiosResponse = {
    data,
    status: 200,
    statusText: '',
    headers: new AxiosHeaders(),
    config,
  }
  return Promise.resolve(response)
}

function LocationProbe() {
  const location = useLocation()
  return <div data-testid="pathname">{location.pathname}</div>
}

function lastParams(url: string): Record<string, unknown> {
  const configs = seen.filter((config) => config.url === url && config.method === 'get')
  return (configs[configs.length - 1]?.params ?? {}) as Record<string, unknown>
}

function renderCatalogAt(entry: string) {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route path="/" element={<EventsCatalogPage />} />
        <Route path="/events" element={<EventsCatalogPage />} />
      </Routes>
      <LocationProbe />
    </MemoryRouter>,
  )
}

describe('EventsCatalogPage on both routes', () => {
  const originalAdapter = apiClient.defaults.adapter

  beforeEach(async () => {
    seen.length = 0
    apiClient.defaults.adapter = adapter
    localStorage.clear()
    await i18n.changeLanguage('uk')
  })

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter
  })

  it('renders the catalog at / and keeps the URL', async () => {
    renderCatalogAt('/')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Події для дітей поруч із вами' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('pathname')).toHaveTextContent('/')
    expect(await screen.findByText('Подія 101')).toBeInTheDocument()
  })

  it('renders the catalog at /events and keeps the URL', async () => {
    renderCatalogAt('/events')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Події для дітей поруч із вами' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('pathname')).toHaveTextContent('/events')
  })

  it('applies category and page from the URL on /events', async () => {
    renderCatalogAt('/events?category=2&page=2')

    await screen.findByText('Подія 101')
    expect(lastParams('/api/v1/events')).toMatchObject({ category_id: 2, page: 2, pageSize: 6 })
    expect(screen.getByTestId('pathname')).toHaveTextContent('/events')
  })

  it('applies search and sort from the URL on /', async () => {
    renderCatalogAt('/?q=театр&sort=created')

    await screen.findByText('Подія 101')
    expect(lastParams('/api/v1/events')).toMatchObject({
      q: 'театр',
      sort: 'created',
      direction: 'desc',
    })
    expect(screen.getByTestId('pathname')).toHaveTextContent('/')
  })

  it('switches the copy to en on /events via the language switcher', async () => {
    const user = userEvent.setup()
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/events']}>
          <AppRouter user={null} />
        </MemoryRouter>
      </AuthProvider>,
    )

    await screen.findByRole('heading', { level: 1, name: 'Події для дітей поруч із вами' })

    await user.click(screen.getByRole('button', { name: 'uk' }))
    await user.click(screen.getByRole('menuitem', { name: 'en' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Events for kids near you' }),
    ).toBeInTheDocument()
    await waitFor(() => {
      expect(lastParams('/api/v1/events').locale).toBe('en')
    })
  })
})
