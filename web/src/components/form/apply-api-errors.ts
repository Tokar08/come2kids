import type { FieldPath, FieldValues, UseFormSetError } from 'react-hook-form'
import { i18n } from '@/i18n'
import { ApiRequestError } from '@/services/api-client'
import type { ApiErrorDetail } from '@/types'

export interface ApplyApiErrorsOptions<TFieldValues extends FieldValues> {
  /** Optional allow-list of form fields; unmapped API fields are returned as a general error. */
  knownFields?: readonly FieldPath<TFieldValues>[]
  /** Optional mapping from API field names (e.g. `first_name`) to form field paths. */
  fieldMap?: Partial<Record<string, FieldPath<TFieldValues>>>
  /** Custom fallback message when no safe server message is available. */
  fallbackMessage?: string
}

interface ExtractedApiError {
  status?: number
  code?: string
  message?: string
  details?: ApiErrorDetail[]
  errors?: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function toStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined
  const items = value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean)
  return items.length > 0 ? items : undefined
}

function toErrorDetails(value: unknown): ApiErrorDetail[] | undefined {
  if (!Array.isArray(value)) return undefined
  const details: ApiErrorDetail[] = []

  for (const item of value) {
    if (!isRecord(item) || typeof item.message !== 'string') continue
    const message = item.message.trim()
    if (!message) continue
    const field =
      typeof item.field === 'string' && item.field.trim() ? item.field.trim() : undefined
    details.push({ field, message })
  }

  return details.length > 0 ? details : undefined
}

function joinMessages(messages: string[]): string | null {
  const unique = Array.from(new Set(messages.map((msg) => msg.trim()).filter(Boolean)))
  if (unique.length === 0) return null

  return unique.reduce((acc, msg) => {
    if (!acc) return msg
    return /[.!?]$/.test(acc) ? `${acc} ${msg}` : `${acc}. ${msg}`
  }, '')
}

function extractApiError(error: unknown): ExtractedApiError | null {
  if (error instanceof ApiRequestError) {
    const errors = toStringArray((error as { errors?: unknown }).errors)
    return {
      status: error.status,
      code: error.code,
      message: error.message,
      details: toErrorDetails(error.details),
      errors,
    }
  }

  if (!isRecord(error)) {
    return null
  }

  // AxiosError-like shape: `{ response: { status, data } }`
  if (isRecord(error.response)) {
    const status = typeof error.response.status === 'number' ? error.response.status : undefined
    const data = error.response.data

    if (isRecord(data)) {
      const code = typeof data.code === 'string' ? data.code : undefined
      const message = typeof data.message === 'string' ? data.message : undefined
      const details = toErrorDetails(data.details)
      const errors = toStringArray(data.errors)

      if (code || message || details || errors) {
        return { status, code, message, details, errors }
      }
    }

    if (status !== undefined) {
      return { status }
    }
  }

  // Plain API error payload or `PUT /api/v1/users/me` `{ errors: [...] }`
  const status = typeof error.status === 'number' ? error.status : undefined
  const code = typeof error.code === 'string' ? error.code : undefined
  const message = typeof error.message === 'string' ? error.message : undefined
  const details = toErrorDetails(error.details)
  const errors = toStringArray(error.errors)

  if (errors || details || code) {
    return { status, code, message, details, errors }
  }

  return null
}

function isServerOrUnknownError(extracted: ExtractedApiError): boolean {
  if (extracted.code === 'INTERNAL_SERVER_ERROR' || extracted.code === 'UNKNOWN') {
    return true
  }
  if (extracted.status !== undefined && (extracted.status === 0 || extracted.status >= 500)) {
    return true
  }
  return false
}

export function applyApiErrors<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>,
  options: ApplyApiErrorsOptions<TFieldValues> = {},
): string | null {
  const { knownFields, fieldMap, fallbackMessage } = options
  const defaultFallback = fallbackMessage ?? i18n.t('serverError', { ns: 'validation' })
  const extracted = extractApiError(error)

  if (!extracted) {
    return defaultFallback
  }

  // Exception endpoint `PUT /api/v1/users/me` returns 422 `{ errors: [...] }`
  if (extracted.errors && extracted.errors.length > 0) {
    return joinMessages(extracted.errors) ?? defaultFallback
  }

  if (isServerOrUnknownError(extracted)) {
    return defaultFallback
  }

  const isValidationError = extracted.status === 422 || extracted.code === 'VALIDATION_FAILED'

  if (isValidationError && extracted.details && extracted.details.length > 0) {
    const knownFieldSet = knownFields ? new Set<string>(knownFields) : null
    const fieldMessages = new Map<FieldPath<TFieldValues>, string[]>()
    const generalMessages: string[] = []

    for (const detail of extracted.details) {
      if (!detail.field) {
        generalMessages.push(detail.message)
        continue
      }

      const mappedField = fieldMap?.[detail.field]
      const isBaseError = detail.field === 'base' && !mappedField && !knownFieldSet?.has('base')

      if (isBaseError) {
        generalMessages.push(detail.message)
        continue
      }

      const targetField = (mappedField ?? detail.field) as FieldPath<TFieldValues>

      if (knownFieldSet && !knownFieldSet.has(targetField)) {
        generalMessages.push(detail.message)
        continue
      }

      const existing = fieldMessages.get(targetField) ?? []
      existing.push(detail.message)
      fieldMessages.set(targetField, existing)
    }

    for (const [field, messages] of fieldMessages) {
      const combined = joinMessages(messages)
      if (combined) {
        setError(field, { type: 'server', message: combined })
      }
    }

    if (generalMessages.length > 0) {
      return joinMessages(generalMessages)
    }

    if (fieldMessages.size > 0) {
      return null
    }
  }

  const safeMessage = extracted.message?.trim()
  return safeMessage || defaultFallback
}
