import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import '@/i18n'
import { OrgRoute, type OrgRouteProps } from '@/routes'
import { apiClient, getMe, type MyOrganization } from '@/services'
import type { AuthUser } from '@/types'

const sampleOrg: MyOrganization['organization'] = {
  id: 10,
  slug: 'kids-club',
  status: 'approved',
  name: 'Kids Club',
  logo_url: null,
}

function createApiAdapter(
  handler: (config: InternalAxiosRequestConfig) => { status: number; data: unknown },
): AxiosAdapter {
  return (config) => {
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
          <Route path="/org/questions" element={<div>Org Questions</div>} />
        </Route>
        <Route path="/login" element={<LocationDisplay />} />
        <Route path="/org" element={<LocationDisplay />} />
        <Route path="/" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('OrgRoute', () => {
  const originalAdapter = apiClient.defaults.adapter

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter
  })

  it('redirects guests to /login without calling /organizations/my', () => {
    const adapterSpy = jest.fn()
    apiClient.defaults.adapter = createApiAdapter((config) => {
      adapterSpy(config.url)
      return { status: 200, data: { data: [] } }
    })

    renderOrgRoute({ user: null }, '/org/events')

    expect(screen.getByTestId('location')).toHaveTextContent('/login')
    expect(screen.getByTestId('from')).toHaveTextContent('/org/events')
    expect(adapterSpy).not.toHaveBeenCalled()
  })

  it('admits a real session user from getMe who is an organization owner', async () => {
    apiClient.defaults.adapter = createApiAdapter((config) => {
      if (config.url === '/api/v1/users/me') {
        return {
          status: 200,
          data: { id: 1, email: 'owner@example.com', platform_role: 'user', first_name: 'Olena' },
        }
      }
      if (config.url === '/api/v1/organizations/my') {
        return { status: 200, data: { data: [{ role: 'owner', organization: sampleOrg }] } }
      }
      return { status: 404, data: { code: 'NOT_FOUND', message: 'Not found' } }
    })

    const sessionUser = await getMe()
    expect(sessionUser.platform_role).toBe('user')

    renderOrgRoute({ user: sessionUser }, '/org/questions')

    expect(await screen.findByText('Org Questions')).toBeInTheDocument()
  })

  it('admits a real session user from getMe who is an organization manager', async () => {
    apiClient.defaults.adapter = createApiAdapter((config) => {
      if (config.url === '/api/v1/users/me') {
        return {
          status: 200,
          data: { id: 2, email: 'manager@example.com', platform_role: 'user' },
        }
      }
      if (config.url === '/api/v1/organizations/my') {
        return { status: 200, data: { data: [{ role: 'manager', organization: sampleOrg }] } }
      }
      return { status: 404, data: { code: 'NOT_FOUND', message: 'Not found' } }
    })

    const sessionUser = await getMe()
    renderOrgRoute({ user: sessionUser }, '/org/events')

    expect(await screen.findByText('Org Events')).toBeInTheDocument()
  })

  it('redirects authenticated users without organization memberships to root', async () => {
    apiClient.defaults.adapter = createApiAdapter((config) => {
      if (config.url === '/api/v1/users/me') {
        return { status: 200, data: { id: 3, email: 'parent@example.com', platform_role: 'user' } }
      }
      return { status: 200, data: { data: [] } }
    })

    const sessionUser = await getMe()
    renderOrgRoute({ user: sessionUser }, '/org/events')

    expect(await screen.findByTestId('location')).toHaveTextContent('/')
  })

  it('enforces allowedRoles based on memberships from /organizations/my', async () => {
    apiClient.defaults.adapter = createApiAdapter(() => ({
      status: 200,
      data: { data: [{ role: 'manager', organization: sampleOrg }] },
    }))

    const managerUser: AuthUser = { id: 4, email: 'manager@example.com', platform_role: 'user' }

    renderOrgRoute(
      { user: managerUser, allowedRoles: ['owner'], redirectTo: '/org' },
      '/org/managers',
    )

    expect(await screen.findByTestId('location')).toHaveTextContent('/org')
  })

  it('allows matching role when allowedRoles is specified', async () => {
    apiClient.defaults.adapter = createApiAdapter(() => ({
      status: 200,
      data: { data: [{ role: 'owner', organization: sampleOrg }] },
    }))

    const ownerUser: AuthUser = { id: 5, email: 'owner@example.com', platform_role: 'user' }

    renderOrgRoute({ user: ownerUser, allowedRoles: ['owner'] }, '/org/managers')

    expect(await screen.findByText('Org Managers')).toBeInTheDocument()
  })

  it('shows an error alert and retries loading memberships when the request fails', async () => {
    const user = userEvent.setup()
    let attempts = 0

    apiClient.defaults.adapter = createApiAdapter(() => {
      attempts += 1
      if (attempts === 1) {
        return {
          status: 500,
          data: { code: 'INTERNAL_SERVER_ERROR', message: 'Internal failure' },
        }
      }
      return { status: 200, data: { data: [{ role: 'owner', organization: sampleOrg }] } }
    })

    const ownerUser: AuthUser = { id: 6, email: 'owner@example.com', platform_role: 'user' }
    renderOrgRoute({ user: ownerUser }, '/org/events')

    expect(await screen.findByText('Сталася помилка')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Спробувати ще раз' }))

    expect(await screen.findByText('Org Events')).toBeInTheDocument()
  })
})
