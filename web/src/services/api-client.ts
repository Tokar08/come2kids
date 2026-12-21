import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios'
import { env } from '@/config'
import { redirectToLogin } from '@/services'
import type { ApiError } from '@/types'

declare module 'axios' {
  export interface AxiosRequestConfig {
    skipAuthRedirect?: boolean
  }
}

function extractErrorStrings(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined
  const items = value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean)
  return items.length > 0 ? items : undefined
}

export class ApiRequestError extends Error {
  readonly status: number
  readonly code: string
  readonly details: ApiError['details']
  readonly errors: ApiError['errors']
  readonly appealToken: ApiError['appeal_token']
  readonly appealTokenExpiresIn: ApiError['appeal_token_expires_in']

  constructor(status: number, payload: ApiError) {
    super(payload.message)
    this.name = 'ApiRequestError'
    this.status = status
    this.code = payload.code
    this.details = payload.details
    this.errors = payload.errors

    const isBlockedResponse = status === 403 && payload.code === 'USER_BLOCKED'
    const appealToken =
      isBlockedResponse && typeof payload.appeal_token === 'string'
        ? payload.appeal_token
        : undefined
    const appealTokenExpiresIn =
      isBlockedResponse && typeof payload.appeal_token_expires_in === 'number'
        ? payload.appeal_token_expires_in
        : undefined

    Object.defineProperties(this, {
      appealToken: {
        value: appealToken,
        enumerable: false,
        writable: false,
        configurable: false,
      },
      appealTokenExpiresIn: {
        value: appealTokenExpiresIn,
        enumerable: false,
        writable: false,
        configurable: false,
      },
    })
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      status: this.status,
      code: this.code,
      details: this.details,
      errors: this.errors,
    }
  }
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  headers: { Accept: 'application/json' },
})

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  try {
    const token = localStorage.getItem('access_token')
    if (token) config.headers.set('Authorization', `Bearer ${token}`)
    config.headers.set('Accept-Language', localStorage.getItem('locale') ?? 'uk')
    return config
  } catch (error) {
    return Promise.reject(error)
  }
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error)
    }

    if (error.response?.status === 401 && !error.config?.skipAuthRedirect) {
      redirectToLogin()
    }

    const status = error.response?.status ?? 0
    const data: unknown = error.response?.data
    const isStandardPayload =
      typeof data === 'object' &&
      data !== null &&
      typeof (data as ApiError).code === 'string' &&
      typeof (data as ApiError).message === 'string'
    const rawErrors =
      typeof data === 'object' && data !== null
        ? extractErrorStrings((data as { errors?: unknown }).errors)
        : undefined

    let payload: ApiError
    if (isStandardPayload) {
      payload = rawErrors ? { ...(data as ApiError), errors: rawErrors } : (data as ApiError)
    } else if (status === 422 && rawErrors) {
      payload = {
        code: 'VALIDATION_FAILED',
        message: rawErrors[0],
        errors: rawErrors,
      }
    } else {
      payload = { code: 'UNKNOWN', message: error.message }
    }

    throw new ApiRequestError(status, payload)
  },
)

export async function apiRequest<T>(path: string, config?: AxiosRequestConfig): Promise<T> {
  const response = await apiClient.request<T>({ ...config, url: path })
  if (response.status === 204) return undefined as T
  return response.data
}
