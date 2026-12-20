import type { UseFormSetError } from 'react-hook-form'
import { applyApiErrors } from '@/components/form'
import { i18n } from '@/i18n'
import { ApiRequestError } from '@/services/api-client'

interface DemoFormValues {
  email: string
  firstName: string
  password: string
}

describe('applyApiErrors', () => {
  let setError: jest.MockedFunction<UseFormSetError<DemoFormValues>>

  beforeEach(async () => {
    setError = jest.fn()
    await i18n.changeLanguage('uk')
  })

  afterAll(async () => {
    await i18n.changeLanguage('uk')
  })

  it('maps 422 details[].field to form fields and returns null when all errors are mapped', () => {
    const error = new ApiRequestError(422, {
      code: 'VALIDATION_FAILED',
      message: 'The request is invalid.',
      details: [
        { field: 'email', message: 'Вже використовується' },
        { field: 'password', message: 'Занадто короткий' },
      ],
    })

    const general = applyApiErrors<DemoFormValues>(error, setError)

    expect(setError).toHaveBeenCalledTimes(2)
    expect(setError).toHaveBeenCalledWith('email', {
      type: 'server',
      message: 'Вже використовується',
    })
    expect(setError).toHaveBeenCalledWith('password', {
      type: 'server',
      message: 'Занадто короткий',
    })
    expect(general).toBeNull()
  })

  it('combines multiple messages for the same field and returns unmapped details as a general error', () => {
    const error = new ApiRequestError(422, {
      code: 'VALIDATION_FAILED',
      message: 'The request is invalid.',
      details: [
        { field: 'password', message: 'Занадто короткий' },
        { field: 'password', message: 'Додайте цифру' },
        { field: 'base', message: 'Несумісні параметри' },
        { message: 'Перевірте введені дані' },
      ],
    })

    const general = applyApiErrors<DemoFormValues>(error, setError)

    expect(setError).toHaveBeenCalledTimes(1)
    expect(setError).toHaveBeenCalledWith('password', {
      type: 'server',
      message: 'Занадто короткий. Додайте цифру',
    })
    expect(general).toBe('Несумісні параметри. Перевірте введені дані')
  })

  it('supports fieldMap and knownFields options', () => {
    const error = new ApiRequestError(422, {
      code: 'VALIDATION_FAILED',
      message: 'The request is invalid.',
      details: [
        { field: 'first_name', message: 'Обовʼязкове поле' },
        { field: 'unknown_attr', message: 'Невідома помилка поля' },
      ],
    })

    const general = applyApiErrors<DemoFormValues>(error, setError, {
      fieldMap: { first_name: 'firstName' },
      knownFields: ['email', 'firstName', 'password'],
    })

    expect(setError).toHaveBeenCalledTimes(1)
    expect(setError).toHaveBeenCalledWith('firstName', {
      type: 'server',
      message: 'Обовʼязкове поле',
    })
    expect(general).toBe('Невідома помилка поля')
  })

  it('handles the PUT /api/v1/users/me 422 { errors: [...] } exception shape', () => {
    const axiosLikeError = {
      response: {
        status: 422,
        data: {
          errors: ["First name can't be blank", 'Phone is invalid'],
        },
      },
    }

    const generalFromAxios = applyApiErrors<DemoFormValues>(axiosLikeError, setError)
    expect(setError).not.toHaveBeenCalled()
    expect(generalFromAxios).toBe("First name can't be blank. Phone is invalid")

    const generalFromPlain = applyApiErrors<DemoFormValues>(
      { errors: ['Помилка профілю'] },
      setError,
    )
    expect(generalFromPlain).toBe('Помилка профілю')
  })

  it('returns the API message without setting fields for non-422 errors with details', () => {
    const blockedError = new ApiRequestError(403, {
      code: 'USER_BLOCKED',
      message: 'Ваш акаунт заблоковано.',
      details: [{ field: 'block_reason', message: 'Spam' }],
    })

    const general = applyApiErrors<DemoFormValues>(blockedError, setError)

    expect(setError).not.toHaveBeenCalled()
    expect(general).toBe('Ваш акаунт заблоковано.')
  })

  it('falls back to localized validation.serverError for 5xx, network, and unknown errors', async () => {
    const serverError = new ApiRequestError(500, {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Internal failure',
    })
    const networkError = new ApiRequestError(0, {
      code: 'UNKNOWN',
      message: 'Network Error',
    })

    expect(applyApiErrors<DemoFormValues>(serverError, setError)).toBe(
      'Помилка сервера. Спробуйте ще раз пізніше.',
    )
    expect(applyApiErrors<DemoFormValues>(networkError, setError)).toBe(
      'Помилка сервера. Спробуйте ще раз пізніше.',
    )
    expect(applyApiErrors<DemoFormValues>(new Error('Unexpected'), setError)).toBe(
      'Помилка сервера. Спробуйте ще раз пізніше.',
    )

    await i18n.changeLanguage('en')
    expect(applyApiErrors<DemoFormValues>(serverError, setError)).toBe(
      'Server error. Please try again later.',
    )
  })
})
