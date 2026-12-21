import { z } from 'zod'
import { i18n } from '@/i18n'

export const DEFAULT_PASSWORD_MIN_LENGTH = 8

const PHONE_CHARS_REGEX = /^\+?[\d\s()-]+$/
const MIN_PHONE_DIGITS = 9
const MAX_PHONE_DIGITS = 15

export interface StringLengthOptions {
  min?: number
  max?: number
}

export interface NumberRangeOptions {
  min?: number
  max?: number
}

export function isValidPhone(value: string): boolean {
  const trimmed = value.trim()
  if (!PHONE_CHARS_REGEX.test(trimmed)) {
    return false
  }

  const digitsCount = trimmed.replace(/\D/g, '').length
  return digitsCount >= MIN_PHONE_DIGITS && digitsCount <= MAX_PHONE_DIGITS
}

export function createRequiredSchema(options: StringLengthOptions = {}) {
  let schema = z
    .string({ error: () => i18n.t('required', { ns: 'validation' }) })
    .trim()
    .min(1, { error: () => i18n.t('required', { ns: 'validation' }) })

  if (options.min !== undefined && options.min > 1) {
    const min = options.min
    schema = schema.min(min, { error: () => i18n.t('minLength', { ns: 'validation', min }) })
  }

  if (options.max !== undefined) {
    const max = options.max
    schema = schema.max(max, { error: () => i18n.t('maxLength', { ns: 'validation', max }) })
  }

  return schema
}

export const requiredSchema = createRequiredSchema()

export const emailSchema = z
  .string({ error: () => i18n.t('required', { ns: 'validation' }) })
  .trim()
  .min(1, { error: () => i18n.t('required', { ns: 'validation' }) })
  .pipe(z.email({ error: () => i18n.t('email', { ns: 'validation' }) }))

export function createPasswordSchema(min = DEFAULT_PASSWORD_MIN_LENGTH) {
  return z
    .string({ error: () => i18n.t('required', { ns: 'validation' }) })
    .min(1, { error: () => i18n.t('required', { ns: 'validation' }) })
    .min(min, { error: () => i18n.t('passwordMin', { ns: 'validation', min }) })
}

export const passwordSchema = createPasswordSchema()

export const phoneSchema = z
  .string({ error: () => i18n.t('required', { ns: 'validation' }) })
  .trim()
  .min(1, { error: () => i18n.t('required', { ns: 'validation' }) })
  .refine(isValidPhone, { error: () => i18n.t('phone', { ns: 'validation' }) })

export const optionalPhoneSchema = z
  .string()
  .trim()
  .refine((value) => value === '' || isValidPhone(value), {
    error: () => i18n.t('phone', { ns: 'validation' }),
  })

const httpUrlSchema = z.url({
  protocol: /^https?$/,
  error: () => i18n.t('invalidUrl', { ns: 'validation' }),
})

export const urlSchema = z
  .string({ error: () => i18n.t('required', { ns: 'validation' }) })
  .trim()
  .min(1, { error: () => i18n.t('required', { ns: 'validation' }) })
  .pipe(httpUrlSchema)

export const optionalUrlSchema = z
  .string()
  .trim()
  .refine((value) => value === '' || httpUrlSchema.safeParse(value).success, {
    error: () => i18n.t('invalidUrl', { ns: 'validation' }),
  })

export function createNumberSchema(options: NumberRangeOptions = {}) {
  let schema = z.number({ error: () => i18n.t('required', { ns: 'validation' }) })

  if (options.min !== undefined) {
    const min = options.min
    schema = schema.min(min, { error: () => i18n.t('minValue', { ns: 'validation', min }) })
  }

  if (options.max !== undefined) {
    const max = options.max
    schema = schema.max(max, { error: () => i18n.t('maxValue', { ns: 'validation', max }) })
  }

  return schema
}

const requiredRawStringSchema = z
  .string({ error: () => i18n.t('required', { ns: 'validation' }) })
  .min(1, { error: () => i18n.t('required', { ns: 'validation' }) })

export function createPasswordConfirmationSchema(min = DEFAULT_PASSWORD_MIN_LENGTH) {
  return z
    .object({
      password: createPasswordSchema(min),
      password_confirmation: requiredRawStringSchema,
    })
    .refine((data) => data.password === data.password_confirmation, {
      path: ['password_confirmation'],
      error: () => i18n.t('passwordMismatch', { ns: 'validation' }),
    })
}
