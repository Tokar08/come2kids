import {
  createNumberSchema,
  createPasswordConfirmationSchema,
  createPasswordSchema,
  createRequiredSchema,
  emailSchema,
  optionalPhoneSchema,
  optionalUrlSchema,
  passwordSchema,
  phoneSchema,
  requiredSchema,
  urlSchema,
} from '@/components/form'
import { i18n } from '@/i18n'

describe('form validation schemas', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('uk')
  })

  afterAll(async () => {
    await i18n.changeLanguage('uk')
  })

  describe('requiredSchema / createRequiredSchema', () => {
    it('trims valid values and rejects empty or whitespace-only strings', () => {
      expect(requiredSchema.parse('  Олена  ')).toBe('Олена')

      const emptyResult = requiredSchema.safeParse('   ')
      expect(emptyResult.success).toBe(false)
      if (!emptyResult.success) {
        expect(emptyResult.error.issues[0].message).toBe('Це поле обовʼязкове')
      }
    })

    it('enforces min and max lengths with interpolated i18n messages', () => {
      const schema = createRequiredSchema({ min: 3, max: 5 })

      const tooShort = schema.safeParse('ab')
      expect(tooShort.success).toBe(false)
      if (!tooShort.success) {
        expect(tooShort.error.issues[0].message).toBe('Мінімальна довжина — 3 символів')
      }

      const tooLong = schema.safeParse('abcdef')
      expect(tooLong.success).toBe(false)
      if (!tooLong.success) {
        expect(tooLong.error.issues[0].message).toBe('Максимальна довжина — 5 символів')
      }

      expect(schema.parse('abc')).toBe('abc')
    })
  })

  describe('emailSchema', () => {
    it('accepts valid emails and trims whitespace', () => {
      expect(emailSchema.parse('  user@example.com  ')).toBe('user@example.com')
    })

    it('returns required message for empty input and email message for invalid format', () => {
      const empty = emailSchema.safeParse('')
      expect(empty.success).toBe(false)
      if (!empty.success) {
        expect(empty.error.issues[0].message).toBe('Це поле обовʼязкове')
      }

      const invalid = emailSchema.safeParse('not-an-email')
      expect(invalid.success).toBe(false)
      if (!invalid.success) {
        expect(invalid.error.issues[0].message).toBe('Введіть коректну електронну пошту')
      }
    })
  })

  describe('passwordSchema / createPasswordSchema / createPasswordConfirmationSchema', () => {
    it('accepts identical passwords with leading or trailing whitespace', () => {
      const schema = createPasswordConfirmationSchema()

      const result = schema.safeParse({
        password: ' secret123 ',
        password_confirmation: ' secret123 ',
      })

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual({
          password: ' secret123 ',
          password_confirmation: ' secret123 ',
        })
      }
    })

    it('rejects password confirmation that differs only by whitespace', () => {
      const schema = createPasswordConfirmationSchema()

      const result = schema.safeParse({
        password: 'secret123',
        password_confirmation: 'secret123 ',
      })

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].path).toEqual(['password_confirmation'])
        expect(result.error.issues[0].message).toBe('Паролі не збігаються')
      }
    })
    it('validates default and custom minimum password length', () => {
      expect(passwordSchema.parse('secret123')).toBe('secret123')

      const tooShort = passwordSchema.safeParse('short')
      expect(tooShort.success).toBe(false)
      if (!tooShort.success) {
        expect(tooShort.error.issues[0].message).toBe('Пароль має містити щонайменше 8 символів')
      }

      const customTooShort = createPasswordSchema(10).safeParse('123456789')
      expect(customTooShort.success).toBe(false)
      if (!customTooShort.success) {
        expect(customTooShort.error.issues[0].message).toBe(
          'Пароль має містити щонайменше 10 символів',
        )
      }
    })

    it('attaches mismatch error to password_confirmation', () => {
      const schema = createPasswordConfirmationSchema()

      const mismatch = schema.safeParse({
        password: 'password123',
        password_confirmation: 'password456',
      })
      expect(mismatch.success).toBe(false)
      if (!mismatch.success) {
        expect(mismatch.error.issues[0].path).toEqual(['password_confirmation'])
        expect(mismatch.error.issues[0].message).toBe('Паролі не збігаються')
      }

      expect(
        schema.safeParse({
          password: 'password123',
          password_confirmation: 'password123',
        }).success,
      ).toBe(true)
    })
  })

  describe('phoneSchema / optionalPhoneSchema', () => {
    it('accepts formatted Ukrainian and international phone numbers', () => {
      expect(phoneSchema.parse('+380 67 123-45-67')).toBe('+380 67 123-45-67')
      expect(phoneSchema.parse('(067) 123 45 67')).toBe('(067) 123 45 67')
    })

    it('rejects malformed or too-short phone numbers', () => {
      for (const value of ['12345', 'abc-123-4567', '--- --- ---']) {
        const result = phoneSchema.safeParse(value)
        expect(result.success).toBe(false)
        if (!result.success) {
          expect(result.error.issues[0].message).toBe('Введіть коректний номер телефону')
        }
      }
    })

    it('allows empty strings in optionalPhoneSchema', () => {
      expect(optionalPhoneSchema.parse('   ')).toBe('')
      expect(optionalPhoneSchema.parse('+380671234567')).toBe('+380671234567')
      expect(optionalPhoneSchema.safeParse('123').success).toBe(false)
    })
  })

  describe('urlSchema / optionalUrlSchema', () => {
    it('accepts http/https URLs and rejects non-http protocols or invalid strings', () => {
      expect(urlSchema.parse('https://come2kids.ua/events')).toBe('https://come2kids.ua/events')
      expect(urlSchema.safeParse('javascript:alert(1)').success).toBe(false)

      const invalid = urlSchema.safeParse('not-a-url')
      expect(invalid.success).toBe(false)
      if (!invalid.success) {
        expect(invalid.error.issues[0].message).toBe('Введіть коректне посилання')
      }

      expect(optionalUrlSchema.parse('')).toBe('')
    })
  })

  describe('createNumberSchema', () => {
    it('validates min and max bounds with i18n messages', () => {
      const schema = createNumberSchema({ min: 1, max: 10 })

      const low = schema.safeParse(0)
      expect(low.success).toBe(false)
      if (!low.success) {
        expect(low.error.issues[0].message).toBe('Мінімальне значення — 1')
      }

      const high = schema.safeParse(11)
      expect(high.success).toBe(false)
      if (!high.success) {
        expect(high.error.issues[0].message).toBe('Максимальне значення — 10')
      }

      expect(schema.parse(5)).toBe(5)
    })
  })

  it('updates validation messages dynamically when the active locale changes', async () => {
    await i18n.changeLanguage('en')

    const result = emailSchema.safeParse('bad')
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Enter a valid email address')
    }
  })
})
