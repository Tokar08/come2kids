import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { apiClient, apiRequest, ApiRequestError } from '@/services'
import { redirectToLogin } from '@/services'

jest.mock('@/services/auth-redirect')

const seen: InternalAxiosRequestConfig[] = []
let reply: { status: number; data: unknown } = { status: 200, data: [] }
let networkError = false

const adapter: AxiosAdapter = (config) => {
  seen.push(config)
  if (networkError) return Promise.reject(new Error('Network Error'))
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
        'Request failed with status code ' + reply.status,
        AxiosError.ERR_BAD_REQUEST,
        config,
        undefined,
        response,
      ),
    )
  }
  return Promise.resolve(response)
}

describe('apiClient', () => {
  const originalBaseURL = apiClient.defaults.baseURL
  const originalAdapter = apiClient.defaults.adapter

  beforeEach(() => {
    seen.length = 0
    reply = { status: 200, data: [] }
    networkError = false
    localStorage.clear()
    apiClient.defaults.adapter = adapter
    jest.mocked(redirectToLogin).mockClear()
  })

  afterEach(() => {
    apiClient.defaults.baseURL = originalBaseURL
    apiClient.defaults.adapter = originalAdapter
  })

  it('sends the stored token as a Bearer header', async () => {
    localStorage.setItem('access_token', 'secret-token')

    await apiRequest('/api/v1/tickets')

    expect(seen[0].headers.get('Authorization')).toBe('Bearer secret-token')
  })

  it('sends public requests without an Authorization header', async () => {
    await expect(apiRequest('/api/v1/tickets')).resolves.toEqual([])

    expect(seen[0].headers.has('Authorization')).toBe(false)
  })

  it('sends the stored locale as an Accept-Language header', async () => {
    localStorage.setItem('locale', 'en')

    await apiRequest('/api/v1/tickets')

    expect(seen[0].headers.get('Accept-Language')).toBe('en')
  })

  it('defaults Accept-Language to uk when no locale is stored', async () => {
    await apiRequest('/api/v1/tickets')

    expect(seen[0].headers.get('Accept-Language')).toBe('uk')
  })

  it('applies the configured baseURL to relative paths', async () => {
    apiClient.defaults.baseURL = 'https://api.test'

    await apiRequest('/ping')

    expect(`${seen[0].baseURL}${seen[0].url}`).toBe('https://api.test/ping')
  })

  it('throws ApiRequestError with the backend code and details on 422', async () => {
    const details = [{ field: 'email', message: 'is invalid' }]
    reply = {
      status: 422,
      data: { code: 'VALIDATION_FAILED', message: 'Validation failed', details },
    }

    const request = apiRequest('/api/v1/tickets', { method: 'POST', data: {} })

    await expect(request).rejects.toBeInstanceOf(ApiRequestError)
    await expect(request).rejects.toMatchObject({
      status: 422,
      code: 'VALIDATION_FAILED',
      details,
    })
  })

  it('preserves the errors array on 422 profile validation responses', async () => {
    const errors = ["First name can't be blank", 'Phone is invalid']
    reply = { status: 422, data: { errors } }

    const request = apiRequest('/api/v1/users/me', { method: 'PUT', data: {} })

    await expect(request).rejects.toBeInstanceOf(ApiRequestError)
    await expect(request).rejects.toMatchObject({
      status: 422,
      code: 'VALIDATION_FAILED',
      message: "First name can't be blank",
      errors,
    })
  })

  it('falls back to UNKNOWN when the error body is not JSON', async () => {
    reply = { status: 500, data: 'Internal Server Error' }

    const request = apiRequest('/api/v1/boom')

    await expect(request).rejects.toBeInstanceOf(ApiRequestError)
    await expect(request).rejects.toMatchObject({ status: 500, code: 'UNKNOWN' })
  })

  it('delegates logout and redirect to auth-redirect on 401', async () => {
    localStorage.setItem('access_token', 'expired-token')
    reply = { status: 401, data: { code: 'UNAUTHORIZED', message: 'Token expired' } }

    const request = apiRequest('/api/v1/me')

    await expect(request).rejects.toBeInstanceOf(ApiRequestError)
    await expect(request).rejects.toMatchObject({ status: 401 })
    expect(localStorage.getItem('access_token')).toBe('expired-token')
    expect(jest.mocked(redirectToLogin)).toHaveBeenCalled()
  })

  it('does not redirect on 401 when skipAuthRedirect is true', async () => {
    reply = {
      status: 401,
      data: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
    }

    const request = apiRequest('/api/v1/auth/login', {
      method: 'POST',
      data: { email: 'user@example.com', password: 'wrong' },
      skipAuthRedirect: true,
    })

    await expect(request).rejects.toBeInstanceOf(ApiRequestError)
    await expect(request).rejects.toMatchObject({ status: 401, code: 'INVALID_CREDENTIALS' })
    expect(jest.mocked(redirectToLogin)).not.toHaveBeenCalled()
  })

  it('returns undefined for a 204 response', async () => {
    reply = { status: 204, data: undefined }

    await expect(apiRequest('/api/v1/tickets/7', { method: 'DELETE' })).resolves.toBeUndefined()
  })

  it('throws ApiRequestError with UNKNOWN on a network error', async () => {
    networkError = true

    const request = apiRequest('/api/v1/offline')

    await expect(request).rejects.toBeInstanceOf(ApiRequestError)
    await expect(request).rejects.toMatchObject({ status: 0, code: 'UNKNOWN' })
  })

  it('preserves appeal token fields as non-enumerable on 403 USER_BLOCKED responses', async () => {
    const details = [{ field: 'block_reason', message: 'Violation of terms' }]
    reply = {
      status: 403,
      data: {
        code: 'USER_BLOCKED',
        message: 'Account is blocked',
        details,
        appeal_token: 'appeal-jwt-token',
        appeal_token_expires_in: 1800,
      },
    }

    const error = await apiRequest('/api/v1/auth/login', {
      method: 'POST',
      data: { email: 'blocked@example.com', password: 'password123' },
      skipAuthRedirect: true,
    }).catch((err: unknown) => err)

    expect(error).toBeInstanceOf(ApiRequestError)
    const apiError = error as ApiRequestError
    expect(apiError).toMatchObject({
      status: 403,
      code: 'USER_BLOCKED',
      details,
    })
    expect(apiError.appealToken).toBe('appeal-jwt-token')
    expect(apiError.appealTokenExpiresIn).toBe(1800)
    expect(Object.keys(apiError)).not.toContain('appealToken')
    expect(Object.keys(apiError)).not.toContain('appealTokenExpiresIn')
    expect(JSON.stringify(apiError)).not.toContain('appeal-jwt-token')
  })

  it('ignores appeal token fields on non-USER_BLOCKED 403 responses', async () => {
    reply = {
      status: 403,
      data: {
        code: 'EMAIL_NOT_CONFIRMED',
        message: 'Confirm email',
        appeal_token: 'leaked-token',
        appeal_token_expires_in: 1800,
      },
    }

    const error = await apiRequest('/api/v1/auth/login', {
      method: 'POST',
      data: { email: 'user@example.com', password: 'password123' },
      skipAuthRedirect: true,
    }).catch((err: unknown) => err)

    expect(error).toBeInstanceOf(ApiRequestError)
    const apiError = error as ApiRequestError
    expect(apiError.appealToken).toBeUndefined()
    expect(apiError.appealTokenExpiresIn).toBeUndefined()
  })
})
