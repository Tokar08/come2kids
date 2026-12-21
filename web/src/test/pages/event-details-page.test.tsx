import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { AuthProvider } from '@/context'
import { eventStrings } from '@/layouts/strings'
import { EventDetailsPage } from '@/pages'
import { apiClient } from '@/services'

jest.setTimeout(10000)

const s = eventStrings.uk
const futureDate = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString()
const pastDate = new Date(Date.now() - 24 * 3600 * 1000).toISOString()

function makeEvent(overrides: Record<string, unknown> = {}) {
  return {
    id: 7,
    title: 'Театр тіней «Світло»',
    description: 'Перший абзац.\n\nДругий абзац.',
    start_at: futureDate,
    end_at: futureDate,
    time_zone: 'Europe/Kyiv',
    location_type: 'offline',
    address: 'вул. Хрещатик, 1',
    city: 'Київ',
    metro: 'Хрещатик',
    age_range: '6–12 років',
    duration_minutes: 90,
    category: { id: 1, name: 'Театр' },
    images: [
      { id: 1, url: 'https://cdn.test/hero.jpg' },
      { id: 2, url: 'https://cdn.test/second.jpg' },
    ],
    average_rating: 4.5,
    reviews_count: 7,
    organization: {
      id: 3,
      slug: 'svitlo',
      name: 'Театр «Світло»',
      address: 'вул. Хрещатик, 1',
      city: 'Київ',
      metro: 'Хрещатик',
      logo_url: null,
      average_rating: 4.8,
      published_events_count: 12,
    },
    ticket_types: [
      {
        id: 11,
        name: 'Стандарт',
        price: 35000,
        quantity: 40,
        remaining_quantity: 20,
        sale_end_at: futureDate,
      },
      {
        id: 12,
        name: 'Пільговий',
        price: 20000,
        quantity: 20,
        remaining_quantity: 5,
        sale_end_at: null,
      },
    ],
    ...overrides,
  }
}

const reviewOne = {
  id: 101,
  author_name: 'Олена Коваль',
  rating: 5,
  text: 'Діти у захваті!',
  created_at: '2026-12-10T10:00:00Z',
}
const reviewTwo = {
  id: 102,
  author_name: 'Іван Петренко',
  rating: 4,
  text: 'Цікава вистава.',
  created_at: '2026-12-11T10:00:00Z',
}
const reviewThree = {
  id: 103,
  author_name: 'Марія Шевченко',
  rating: 5,
  text: 'Рекомендую!',
  created_at: '2026-12-12T10:00:00Z',
}

const reviewsPageOne = {
  data: [reviewOne, reviewTwo],
  pagination: { page: 1, pageSize: 5, totalCount: 7, totalPages: 2 },
}
const reviewsPageTwo = {
  data: [reviewThree],
  pagination: { page: 2, pageSize: 5, totalCount: 7, totalPages: 2 },
}
const emptyReviewsPage = {
  data: [],
  pagination: { page: 1, pageSize: 5, totalCount: 0, totalPages: 1 },
}

const questionWithAnswer = {
  id: 201,
  author_name: 'Олег Мельник',
  text: 'Чи є паркування біля театру?',
  created_at: '2026-12-12T10:00:00Z',
  answer: { text: 'Так, є безкоштовне паркування.', created_at: '2026-12-13T10:00:00Z' },
}
const questionsPage = {
  data: [questionWithAnswer],
  pagination: { page: 1, pageSize: 5, totalCount: 1, totalPages: 1 },
}
const emptyQuestionsPage = {
  data: [],
  pagination: { page: 1, pageSize: 5, totalCount: 0, totalPages: 1 },
}

const emptySubscriptions = {
  data: [],
  pagination: { page: 1, pageSize: 100, totalCount: 0, totalPages: 1 },
}

interface Reply {
  status: number
  data: unknown
}

function json(data: unknown, status = 200): Reply {
  return { status, data }
}

const serverError: Reply = { status: 500, data: { code: 'UNKNOWN', message: 'Server error' } }

const seen: InternalAxiosRequestConfig[] = []
let routes: Record<string, (config: InternalAxiosRequestConfig) => Reply> = {}

function makeRoutes(): Record<string, (config: InternalAxiosRequestConfig) => Reply> {
  return {
    'GET /api/v1/events/7': () => json({ data: makeEvent() }),
    'GET /api/v1/events/7/reviews': (config) =>
      json(config.params?.page === 2 ? reviewsPageTwo : reviewsPageOne),
    'GET /api/v1/events/7/questions': () => json(questionsPage),
    'GET /api/v1/subscriptions/my': () => json(emptySubscriptions),
    'GET /api/v1/users/me': () => json({ id: 1, email: 'user@example.com', platform_role: 'user' }),
    'POST /api/v1/events/7/reservations': () => json({ data: { id: 99 } }, 201),
    'POST /api/v1/events/7/reviews': () =>
      json({ data: { ...reviewOne, id: 500, text: 'Чудово!' } }, 201),
    'POST /api/v1/events/7/questions': () =>
      json(
        {
          data: {
            id: 900,
            author_name: 'Іван Петренко',
            text: 'Нове питання',
            created_at: new Date().toISOString(),
            answer: null,
          },
        },
        201,
      ),
    'POST /api/v1/subscriptions': (config) => {
      const body = JSON.parse(String(config.data)) as { target_type: string; target_id: number }
      return json(
        {
          data: {
            id: 55,
            target_type: body.target_type,
            target_id: body.target_id,
            created_at: new Date().toISOString(),
          },
        },
        201,
      )
    },
    'DELETE /api/v1/subscriptions/55': () => ({ status: 204, data: undefined }),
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

function LoginProbe() {
  const location = useLocation()
  const state = location.state as { from?: string } | null
  return (
    <div>
      <span>login page</span>
      <span data-testid="login-from">{state?.from ?? ''}</span>
    </div>
  )
}

function renderPage() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/events/7']}>
        <Routes>
          <Route path="/events/:id" element={<EventDetailsPage />} />
          <Route path="/login" element={<LoginProbe />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  )
}

async function waitForEvent() {
  await screen.findByRole('heading', { level: 1, name: 'Театр тіней «Світло»' })
}

async function waitForSession() {
  await waitFor(() => {
    expect(seen.some((config) => config.url === '/api/v1/subscriptions/my')).toBe(true)
  })
}

function signIn() {
  localStorage.setItem('access_token', 'valid-token')
}

function postedBody(url: string): unknown {
  const config = seen.find((item) => item.url === url && item.method === 'post')
  return config ? JSON.parse(String(config.data)) : undefined
}

describe('EventDetailsPage', () => {
  const originalAdapter = apiClient.defaults.adapter

  beforeEach(() => {
    seen.length = 0
    localStorage.clear()
    routes = makeRoutes()
    apiClient.defaults.adapter = adapter
  })

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter
  })

  it('renders the filled state with header, reviews, questions and tickets', async () => {
    renderPage()
    await waitForEvent()

    expect(screen.getByRole('link', { name: s.backLabel })).toHaveAttribute('href', s.backHref)
    expect(screen.getByText('Театр')).toBeInTheDocument()
    expect(screen.getByText(s.chipOffline)).toBeInTheDocument()
    expect(screen.getByText('6–12 років')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: `${s.reviewsTitle} · 7` })).toBeInTheDocument()
    expect(screen.getByText('Олена Коваль')).toBeInTheDocument()
    expect(screen.getByText('Діти у захваті!')).toBeInTheDocument()
    expect(screen.getByText('Чи є паркування біля театру?')).toBeInTheDocument()
    expect(screen.getAllByText(s.organizerBadge).length).toBeGreaterThan(0)
    expect(screen.getByText('Так, є безкоштовне паркування.')).toBeInTheDocument()
    expect(screen.getByRole('radiogroup', { name: s.ticketGroupLabel })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: s.purchaseLabel })).toBeEnabled()
    expect(screen.getAllByRole('heading', { name: 'Театр «Світло»' })).toHaveLength(2)
    expect(screen.getByRole('button', { name: s.followEventLabel })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: s.followOrganizerLabel })).toBeInTheDocument()
  })

  it('shows empty hints instead of review and question lists', async () => {
    routes['GET /api/v1/events/7/reviews'] = () => json(emptyReviewsPage)
    routes['GET /api/v1/events/7/questions'] = () => json(emptyQuestionsPage)

    renderPage()
    await waitForEvent()

    expect(await screen.findByText(s.reviewsEmptyTitle)).toBeInTheDocument()
    expect(screen.getByText(s.reviewsEmpty)).toBeInTheDocument()
    expect(screen.getByText(s.questionsEmptyTitle)).toBeInTheDocument()
    expect(screen.getByText(s.questionsEmpty)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: s.reviewsTitle })).toBeInTheDocument()
    expect(screen.queryByText('Олена Коваль')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: s.leaveReviewLabel })).toBeInTheDocument()
  })

  it('disables purchase with a note when every ticket type is sold out', async () => {
    routes['GET /api/v1/events/7'] = () =>
      json({
        data: makeEvent({
          ticket_types: [
            {
              id: 11,
              name: 'Стандарт',
              price: 35000,
              quantity: 40,
              remaining_quantity: 0,
              sale_end_at: null,
            },
            {
              id: 12,
              name: 'Пільговий',
              price: 20000,
              quantity: 20,
              remaining_quantity: 0,
              sale_end_at: null,
            },
          ],
        }),
      })

    renderPage()
    await waitForEvent()

    expect(screen.getByRole('button', { name: s.soldOutPurchaseLabel })).toBeDisabled()
    expect(screen.getByText(s.soldOutAlertTitle)).toBeInTheDocument()
    expect(screen.getByText(s.soldOutNote)).toBeInTheDocument()
    expect(screen.getAllByText(s.soldOutBadge)).toHaveLength(2)
    expect(screen.getByText(s.soldOutMeta(40, 40))).toBeInTheDocument()
    expect(screen.getByText(s.soldOutMeta(20, 20))).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Стандарт/ })).toBeDisabled()
  })

  it('marks a finished event, disables purchase but keeps reviews open', async () => {
    routes['GET /api/v1/events/7'] = () =>
      json({ data: makeEvent({ start_at: pastDate, end_at: pastDate }) })

    renderPage()
    await waitForEvent()

    expect(screen.getByText(s.finishedCardTitle)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: s.purchaseLabel })).not.toBeInTheDocument()
    expect(screen.getByText(/valid або used|valid or used/)).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: s.leaveReviewLabel })).toHaveLength(2)
  })

  it('creates a reservation and shows the success alert with its id', async () => {
    const user = userEvent.setup()
    signIn()
    renderPage()
    await waitForEvent()
    await waitForSession()

    await user.click(screen.getByRole('button', { name: s.purchaseLabel }))

    expect(await screen.findByText(s.reservationSuccess(99))).toBeInTheDocument()
    expect(postedBody('/api/v1/events/7/reservations')).toEqual({
      ticket_type_id: 11,
      quantity: 1,
    })
  })

  it('updates the total when the quantity stepper changes', async () => {
    const user = userEvent.setup()
    renderPage()
    await waitForEvent()

    expect(screen.getByText(`350 ${s.uahLabel}`, { selector: '.font-heading' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: s.increaseLabel }))

    expect(screen.getByText(`700 ${s.uahLabel}`, { selector: '.font-heading' })).toBeInTheDocument()
  })

  it('submits a review from the modal and refetches the list', async () => {
    const user = userEvent.setup()
    signIn()
    renderPage()
    await waitForEvent()
    await waitForSession()

    await user.click(screen.getByRole('button', { name: s.leaveReviewLabel }))
    const dialog = screen.getByRole('dialog', { name: s.reviewModalTitle })
    expect(dialog).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: s.starOptionLabel(5) }))
    await user.type(screen.getByRole('textbox', { name: s.reviewTextLabel }), 'Чудово!')
    await user.click(screen.getByRole('button', { name: s.reviewSubmitLabel }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(postedBody('/api/v1/events/7/reviews')).toEqual({ rating: 5, text: 'Чудово!' })
    const reviewFetches = seen.filter(
      (config) => config.url === '/api/v1/events/7/reviews' && config.method === 'get',
    )
    expect(reviewFetches.length).toBeGreaterThanOrEqual(2)
  })

  it('appends the next review page and hides the show more link at the end', async () => {
    const user = userEvent.setup()
    renderPage()
    await waitForEvent()

    const showMore = await screen.findByRole('button', { name: s.showMoreReviewsLabel })
    await user.click(showMore)

    expect(await screen.findByText('Рекомендую!')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: s.showMoreReviewsLabel })).not.toBeInTheDocument()
    const pageTwo = seen.find(
      (config) => config.url === '/api/v1/events/7/reviews' && config.params?.page === 2,
    )
    expect(pageTwo).toBeDefined()
  })

  it('sends a guest to login with the return path when following', async () => {
    const user = userEvent.setup()
    renderPage()
    await waitForEvent()

    await user.click(screen.getByRole('button', { name: s.followEventLabel }))

    expect(await screen.findByText('login page')).toBeInTheDocument()
    expect(screen.getByTestId('login-from')).toHaveTextContent('/events/7')
  })

  it('toggles the event subscription with POST and DELETE for a signed in user', async () => {
    const user = userEvent.setup()
    signIn()
    renderPage()
    await waitForEvent()
    await waitForSession()

    await user.click(screen.getByRole('button', { name: s.followEventLabel }))
    expect(await screen.findByRole('button', { name: s.unfollowEventLabel })).toBeInTheDocument()
    expect(postedBody('/api/v1/subscriptions')).toEqual({ target_type: 'event', target_id: 7 })

    await user.click(screen.getByRole('button', { name: s.unfollowEventLabel }))
    expect(await screen.findByRole('button', { name: s.followEventLabel })).toBeInTheDocument()
    expect(
      seen.some(
        (config) => config.url === '/api/v1/subscriptions/55' && config.method === 'delete',
      ),
    ).toBe(true)
  })

  it('prepends a submitted question with the fresh badge', async () => {
    const user = userEvent.setup()
    signIn()
    renderPage()
    await waitForEvent()
    await waitForSession()

    await user.type(screen.getByRole('textbox', { name: s.questionFormTitle }), 'Нове питання')
    await user.click(screen.getByRole('button', { name: s.sendQuestionLabel }))

    expect(await screen.findByText(s.justNowBadge)).toBeInTheDocument()
    expect(screen.getByText('Нове питання')).toBeInTheDocument()
    expect(postedBody('/api/v1/events/7/questions')).toEqual({ text: 'Нове питання' })
    expect(screen.getByRole('textbox', { name: s.questionFormTitle })).toHaveValue('')
  })

  it('sends a guest to login when submitting a question', async () => {
    const user = userEvent.setup()
    renderPage()
    await waitForEvent()

    await user.type(screen.getByRole('textbox', { name: s.questionFormTitle }), 'Нове питання')
    await user.click(screen.getByRole('button', { name: s.sendQuestionLabel }))

    expect(await screen.findByText('login page')).toBeInTheDocument()
    expect(screen.getByTestId('login-from')).toHaveTextContent('/events/7')
  })

  it('shows an error alert for a failed event load and recovers on retry', async () => {
    const user = userEvent.setup()
    let calls = 0
    routes['GET /api/v1/events/7'] = () => {
      calls += 1
      return calls === 1 ? serverError : json({ data: makeEvent() })
    }

    renderPage()

    const retry = await screen.findByRole('button', { name: s.retryLabel })
    expect(screen.getByRole('alert')).toHaveTextContent(s.errorTitle)

    await user.click(retry)

    await waitForEvent()
  })

  it('shows an error alert for a failed reviews load and recovers on retry', async () => {
    const user = userEvent.setup()
    let calls = 0
    routes['GET /api/v1/events/7/reviews'] = () => {
      calls += 1
      return calls === 1 ? serverError : json(reviewsPageOne)
    }

    renderPage()
    await waitForEvent()

    const retry = await screen.findByRole('button', { name: s.retryLabel })
    await user.click(retry)

    expect(await screen.findByText('Олена Коваль')).toBeInTheDocument()
  })

  it('sends a guest to login when opening the review modal', async () => {
    const user = userEvent.setup()
    renderPage()
    await waitForEvent()

    await user.click(screen.getByRole('button', { name: s.leaveReviewLabel }))

    expect(await screen.findByText('login page')).toBeInTheDocument()
    expect(screen.getByTestId('login-from')).toHaveTextContent('/events/7')
  })

  it('sends a guest to login when purchasing tickets', async () => {
    const user = userEvent.setup()
    renderPage()
    await waitForEvent()

    await user.click(screen.getByRole('button', { name: s.purchaseLabel }))

    expect(await screen.findByText('login page')).toBeInTheDocument()
    expect(screen.getByTestId('login-from')).toHaveTextContent('/events/7')
  })

  it('shows a purchase error alert and recovers on retry', async () => {
    const user = userEvent.setup()
    signIn()
    let calls = 0
    routes['POST /api/v1/events/7/reservations'] = () => {
      calls += 1
      return calls === 1 ? serverError : json({ data: { id: 99 } }, 201)
    }

    renderPage()
    await waitForEvent()
    await waitForSession()

    await user.click(screen.getByRole('button', { name: s.purchaseLabel }))
    expect(await screen.findByText(s.purchaseErrorText)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: s.retryLabel }))
    expect(await screen.findByText(s.reservationSuccess(99))).toBeInTheDocument()
  })

  it('toggles the organizer subscription for a signed in user', async () => {
    const user = userEvent.setup()
    signIn()
    renderPage()
    await waitForEvent()
    await waitForSession()

    await user.click(screen.getByRole('button', { name: s.followOrganizerLabel }))

    expect(
      await screen.findByRole('button', { name: s.unfollowOrganizerLabel }),
    ).toBeInTheDocument()
    expect(postedBody('/api/v1/subscriptions')).toEqual({
      target_type: 'organization',
      target_id: 3,
    })
  })

  it('keeps the review modal open with an error alert when the post fails', async () => {
    const user = userEvent.setup()
    signIn()
    routes['POST /api/v1/events/7/reviews'] = () => serverError

    renderPage()
    await waitForEvent()
    await waitForSession()

    await user.click(screen.getByRole('button', { name: s.leaveReviewLabel }))
    await user.click(screen.getByRole('radio', { name: s.starOptionLabel(4) }))
    await user.type(screen.getByRole('textbox', { name: s.reviewTextLabel }), 'Чудово!')
    await user.click(screen.getByRole('button', { name: s.reviewSubmitLabel }))

    expect(await screen.findByText(s.reviewErrorText)).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: s.reviewModalTitle })).toBeInTheDocument()
  })
})
