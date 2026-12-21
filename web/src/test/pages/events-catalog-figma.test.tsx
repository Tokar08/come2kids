import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useSearchParams } from 'react-router-dom'
import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { CATALOG_CITIES } from '@/components/event'
import { i18n } from '@/i18n'
import { EventsCatalogPage } from '@/pages'
import { apiClient } from '@/services'

function makeItem(id: number, overrides: Record<string, unknown> = {}) {
  return {
    id,
    title: `Подія ${id}`,
    time_zone: 'Europe/Kyiv',
    location_type: 'offline',
    address: 'вул. Хрещатик, 1',
    city: 'Київ',
    online_url: null,
    banner_url: null,
    status: 'published',
    reviews_count: 23,
    average_rating: 4.8,
    start_at: '2026-12-12T09:00:00Z',
    end_at: '2026-12-12T11:00:00Z',
    finished: false,
    category: { id: 1, slug: 'teatr', name: 'Театр' },
    organization: { id: 3, slug: 'svitlo', name: 'Театр «Світло»' },
    ...overrides,
  }
}

const tenCategories = {
  data: [
    { id: 1, slug: 'c1', name: 'Категорія 1', events_count: 3 },
    { id: 2, slug: 'c2', name: 'Категорія 2', events_count: 12 },
    { id: 3, slug: 'c3', name: 'Категорія 3', events_count: 7 },
    { id: 4, slug: 'c4', name: 'Категорія 4', events_count: 1 },
    { id: 5, slug: 'c5', name: 'Категорія 5', events_count: 9 },
    { id: 6, slug: 'c6', name: 'Категорія 6', events_count: 5 },
    { id: 7, slug: 'c7', name: 'Категорія 7', events_count: 11 },
    { id: 8, slug: 'c8', name: 'Категорія 8', events_count: 2 },
    { id: 9, slug: 'c9', name: 'Категорія 9', events_count: 8 },
    { id: 10, slug: 'c10', name: 'Категорія 10', events_count: 4 },
    { id: 11, slug: 'c11', name: 'Категорія 11', events_count: 0 },
  ],
}

const pageReply = {
  data: [
    makeItem(101),
    makeItem(102, { reviews_count: 5 }),
    makeItem(103),
    makeItem(104),
    makeItem(105),
    makeItem(106),
  ],
  pagination: { page: 1, pageSize: 6, totalCount: 90, totalPages: 15 },
}

interface Reply {
  status: number
  data: unknown
}

function json(data: unknown, status = 200): Reply {
  return { status, data }
}

const seen: InternalAxiosRequestConfig[] = []
let routes: Record<string, (config: InternalAxiosRequestConfig) => Reply> = {}

function makeRoutes(): Record<string, (config: InternalAxiosRequestConfig) => Reply> {
  return {
    'GET /api/v1/events': (config) => {
      const from = config.params?.date_from as string | undefined
      const to = config.params?.date_to as string | undefined
      if (from || to) {
        const data = pageReply.data.filter((item) => {
          const start = String(item.start_at)
          if (from && start < from) return false
          if (to && start > `${to}T23:59:59Z`) return false
          return true
        })
        return json({
          data,
          pagination: {
            page: 1,
            pageSize: 6,
            totalCount: data.length,
            totalPages: Math.max(1, Math.ceil(data.length / 6)),
          },
        })
      }
      return json({
        ...pageReply,
        pagination: { ...pageReply.pagination, page: Number(config.params?.page ?? 1) },
      })
    },
    'GET /api/v1/categories': () => json(tenCategories),
  }
}

const adapter: AxiosAdapter = (config) => {
  seen.push(config)
  const key = `${(config.method ?? 'get').toUpperCase()} ${config.url ?? ''}`
  const handler = routes[key]
  if (!handler) {
    return Promise.reject(new AxiosError(`No mock for ${key}`, AxiosError.ERR_BAD_REQUEST, config))
  }
  const reply = handler(config)
  const response: AxiosResponse = {
    data: reply.data,
    status: reply.status,
    statusText: '',
    headers: new AxiosHeaders(),
    config,
  }
  if (reply.status < 200 || reply.status >= 300) {
    return Promise.reject(
      new AxiosError(
        `Request failed with status code ${reply.status}`,
        AxiosError.ERR_BAD_REQUEST,
        config,
        undefined,
        response,
      ),
    )
  }
  return Promise.resolve(response)
}

function UrlProbe() {
  const [params] = useSearchParams()
  return <div data-testid="url">{params.toString()}</div>
}

function renderCatalog(initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/" element={<EventsCatalogPage />} />
        <Route path="/events/:id" element={<div>event details page</div>} />
      </Routes>
      <UrlProbe />
    </MemoryRouter>,
  )
}

function lastEventsParams(): Record<string, unknown> {
  const configs = seen.filter(
    (config) => config.url === '/api/v1/events' && config.method === 'get',
  )
  return (configs[configs.length - 1]?.params ?? {}) as Record<string, unknown>
}

describe('EventsCatalogPage Figma S2.01', () => {
  const originalAdapter = apiClient.defaults.adapter

  beforeEach(async () => {
    seen.length = 0
    routes = makeRoutes()
    apiClient.defaults.adapter = adapter
    localStorage.clear()
    await i18n.changeLanguage('uk')
  })

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter
  })

  it('requests pageSize 6 and renders «Усі» first, top-7 descending, no zero categories', async () => {
    renderCatalog()
    await screen.findByText('Подія 101')

    expect(lastEventsParams()).toMatchObject({ page: 1, pageSize: 6 })

    const group = screen.getByRole('group', { name: 'Категорії подій' })
    const chips = within(group).getAllByRole('button')
    expect(chips).toHaveLength(8)

    expect(chips[0]).toHaveTextContent('Усі')
    expect(chips[0]).toHaveTextContent('62')
    expect(chips[1]).toHaveTextContent('Категорія 2')
    expect(chips[1]).toHaveTextContent('12')
    expect(chips[2]).toHaveTextContent('Категорія 7')
    expect(chips[2]).toHaveTextContent('11')
    expect(chips[7]).toHaveTextContent('Категорія 10')
    expect(chips[7]).toHaveTextContent('4')

    expect(screen.queryByRole('button', { name: /Категорія 11/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Категорія 1 / })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Категорія 8 / })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Категорія 4 / })).not.toBeInTheDocument()
    expect(screen.queryByText('NaN')).not.toBeInTheDocument()
  })

  it('offers the alphabetically sorted city whitelist with «Усі міста» first', async () => {
    renderCatalog()
    await screen.findByText('Подія 101')

    const citySelect = screen.getByRole('combobox', { name: 'Місто' })
    const options = within(citySelect).getAllByRole('option')
    expect(options).toHaveLength(CATALOG_CITIES.length + 1)
    expect(options[0]).toHaveTextContent('Усі міста')
    expect(options[1]).toHaveTextContent('Біла Церква')

    const values = options.slice(1).map((option) => option.getAttribute('value'))
    expect(values).toEqual([...CATALOG_CITIES])
    expect(values).toEqual([...values].sort((a, b) => (a ?? '').localeCompare(b ?? '', 'uk')))
    expect(values).toContain('Київ')
    expect(values).toContain('Ужгород')
  })

  it('formats the card date as short weekday, day and month, start–end time', async () => {
    renderCatalog()

    expect(await screen.findAllByText('сб, 12 груд · 11:00–13:00')).toHaveLength(6)
  })

  it('renders exactly six cards for a six-item response', async () => {
    const { container } = renderCatalog()
    await screen.findByText('Подія 101')

    expect(container.querySelectorAll('article')).toHaveLength(6)
    expect(screen.getAllByRole('link', { name: 'Детальніше' })).toHaveLength(6)
    expect(screen.getByText('Подія 106')).toBeInTheDocument()
  })

  it('renders the reviews count from the API field of each mocked event', async () => {
    renderCatalog()
    await screen.findByText('Подія 101')

    const ratings = screen.getAllByRole('img', { name: 'Рейтинг' })
    expect(ratings[0]).toHaveTextContent('4.8 (23 відгуки)')
    expect(ratings[1]).toHaveTextContent('4.8 (5 відгуків)')
  })

  it('always shows the rating row, falling back to 0.0 (0 відгуків)', async () => {
    routes['GET /api/v1/events'] = () =>
      json({
        data: [makeItem(101, { average_rating: null, reviews_count: 0 })],
        pagination: { page: 1, pageSize: 6, totalCount: 1, totalPages: 1 },
      })

    renderCatalog()

    const rating = await screen.findByRole('img', { name: 'Рейтинг' })
    expect(rating).toHaveTextContent('0.0 (0 відгуків)')
    expect(rating.querySelector('svg')).toHaveClass('text-accent')
  })

  it('renders the 48px image placeholder icon without text and the token chip colors', async () => {
    const { container } = renderCatalog()
    await screen.findByText('Подія 101')

    expect(screen.queryByText('Зображення незабаром')).not.toBeInTheDocument()
    const placeholders = container.querySelectorAll('article > div:first-child')
    expect(placeholders).toHaveLength(6)
    placeholders.forEach((placeholder) => {
      expect(placeholder).toHaveClass('bg-brand-subtle')
      expect(placeholder.textContent).toBe('')
      const icon = placeholder.querySelector('svg')
      expect(icon).toHaveAttribute('width', '48')
      expect(icon).toHaveAttribute('height', '48')
      expect(icon).toHaveClass('text-brand')
    })

    const categoryChip = screen.getAllByText('Театр').find((element) => element.tagName === 'LI')
    const formatChip = screen.getAllByText('Офлайн').find((element) => element.tagName === 'LI')
    expect(categoryChip).toHaveClass('bg-brand-subtle', 'text-brand')
    expect(formatChip).toHaveClass('bg-surface-subtle', 'text-ink-600')
  })

  it('renders the Rubik 22px brand title and the Building2 organizer icon', async () => {
    const { container } = renderCatalog()
    await screen.findByText('Подія 101')

    const title = screen.getByRole('heading', { name: 'Подія 101' })
    expect(title).toHaveClass(
      'font-heading',
      'text-[22px]',
      'font-semibold',
      'leading-[130%]',
      'text-brand',
    )

    const organizerIcon = container.querySelector('.lucide-building-2')
    expect(organizerIcon).toHaveClass('text-text-secondary')
    expect(organizerIcon).toHaveAttribute('width', '16')
    expect(container.querySelector('.lucide-users')).not.toBeInTheDocument()
  })

  it('puts the rating and the sm details button in one bottom row', async () => {
    renderCatalog()
    await screen.findByText('Подія 101')

    const rating = screen.getAllByRole('img', { name: 'Рейтинг' })[0]
    const link = screen.getAllByRole('link', { name: 'Детальніше' })[0]
    expect(rating.parentElement).toBe(link.parentElement)
    expect(rating.parentElement).toHaveClass('justify-between')
    expect(link).toHaveAttribute('href', '/events/101')
    expect(link).toHaveClass('h-9', 'px-4', 'text-sm', 'bg-accent', 'text-on-accent')
  })

  it('shows compact pagination 1 / 15 with brand arrows and walks pages', async () => {
    const user = userEvent.setup()
    renderCatalog()
    await screen.findByText('Подія 101')

    expect(screen.getByText('1 / 15')).toBeInTheDocument()
    const previous = screen.getByRole('button', { name: 'Попередня сторінка' })
    const next = screen.getByRole('button', { name: 'Наступна сторінка' })
    expect(previous).toBeDisabled()
    expect(next).toHaveClass('text-brand')

    await user.click(next)
    await waitFor(() => {
      expect(lastEventsParams().page).toBe(2)
    })
    expect(screen.getByText('2 / 15')).toBeInTheDocument()
    expect(new URLSearchParams(screen.getByTestId('url').textContent ?? '').get('page')).toBe('2')

    await user.click(screen.getByRole('button', { name: 'Попередня сторінка' }))
    await waitFor(() => {
      expect(lastEventsParams().page).toBe(1)
    })
    expect(screen.getByText('1 / 15')).toBeInTheDocument()
  })

  it('keeps the search button inside the search pill', async () => {
    renderCatalog()
    await screen.findByText('Подія 101')

    const search = screen.getByRole('search')
    const button = screen.getByRole('button', { name: 'Знайти' })
    expect(search.contains(button)).toBe(true)
    expect(button).toHaveClass('absolute', 'right-1')
    expect(screen.getByRole('searchbox')).toHaveClass('pr-28')
  })

  it('sends the exact query string with pageSize 6', async () => {
    renderCatalog()
    await screen.findByText('Подія 101')

    const query = new URLSearchParams(lastEventsParams() as Record<string, string>).toString()
    expect(query).toBe('page=1&pageSize=6&sort=date&direction=asc&locale=uk')
  })

  it('filters by date_from and shows the empty state for a future range', async () => {
    const user = userEvent.setup()
    renderCatalog('/?from=2029-05-20')

    expect(await screen.findByText('Нічого не знайдено')).toBeInTheDocument()
    expect(lastEventsParams().date_from).toBe('2029-05-20')
    expect(screen.queryByText('Подія 101')).not.toBeInTheDocument()

    const reset = screen.getByRole('button', { name: 'Скинути фільтри' })
    expect(reset).toHaveClass('bg-bg-accent')
    await user.click(reset)

    await screen.findByText('Подія 101')
    expect(lastEventsParams().date_from).toBeUndefined()
  })
})
