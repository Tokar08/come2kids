import { zodResolver } from '@hookform/resolvers/zod'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Form, FormField, Input, emailSchema, passwordSchema } from '@/components/form'
import { Button } from '@/components/ui'
import { i18n } from '@/i18n'
import { ApiRequestError } from '@/services/api-client'

const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
})

type LoginValues = z.infer<typeof loginSchema>

interface TestLoginFormProps {
  onSubmit: (values: LoginValues) => void | Promise<void>
  onSubmitError?: (error: unknown, generalMessage: string | null) => void
}

function TestLoginForm({ onSubmit, onSubmitError }: TestLoginFormProps) {
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  return (
    <Form form={form} onSubmit={onSubmit} onSubmitError={onSubmitError}>
      <FormField
        name="email"
        control={form.control}
        render={({ field, error }) => <Input {...field} label="Email" error={error} />}
      />
      <FormField
        name="password"
        render={({ field, error }) => (
          <Input {...field} type="password" label="Пароль" error={error} />
        )}
      />
      <Button type="submit">Увійти</Button>
    </Form>
  )
}

describe('Form and FormField', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('uk')
  })

  afterAll(async () => {
    await i18n.changeLanguage('uk')
  })

  it('validates fields with zodResolver and shows localized i18n error messages', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn()

    render(<TestLoginForm onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Email'), 'not-an-email')
    await user.type(screen.getByLabelText('Пароль'), '123')
    await user.click(screen.getByRole('button', { name: 'Увійти' }))

    expect(await screen.findByText('Введіть коректну електронну пошту')).toBeInTheDocument()
    expect(screen.getByText('Пароль має містити щонайменше 8 символів')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits parsed values when validation passes', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn()

    render(<TestLoginForm onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Email'), '  parent@example.com  ')
    await user.type(screen.getByLabelText('Пароль'), 'secret123')
    await user.click(screen.getByRole('button', { name: 'Увійти' }))

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        { email: 'parent@example.com', password: 'secret123' },
        expect.anything(),
      )
    })
  })

  it('maps 422 API field errors onto FormField inputs without showing a root alert', async () => {
    const user = userEvent.setup()
    const onSubmitError = jest.fn()
    const apiError = new ApiRequestError(422, {
      code: 'VALIDATION_FAILED',
      message: 'The request is invalid.',
      details: [{ field: 'email', message: 'Ця пошта вже зареєстрована' }],
    })
    const onSubmit = jest.fn().mockRejectedValue(apiError)

    render(<TestLoginForm onSubmit={onSubmit} onSubmitError={onSubmitError} />)

    await user.type(screen.getByLabelText('Email'), 'taken@example.com')
    await user.type(screen.getByLabelText('Пароль'), 'secret123')
    await user.click(screen.getByRole('button', { name: 'Увійти' }))

    expect(await screen.findByText('Ця пошта вже зареєстрована')).toBeInTheDocument()
    expect(onSubmitError).toHaveBeenCalledWith(apiError, null)
  })

  it('shows a root alert for general API errors and clears it on the next successful submit', async () => {
    const user = userEvent.setup()
    const apiError = new ApiRequestError(401, {
      code: 'INVALID_CREDENTIALS',
      message: 'Невірний email або пароль',
    })
    const onSubmit = jest.fn().mockRejectedValueOnce(apiError).mockResolvedValueOnce(undefined)

    render(<TestLoginForm onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Email'), 'parent@example.com')
    await user.type(screen.getByLabelText('Пароль'), 'secret123')
    await user.click(screen.getByRole('button', { name: 'Увійти' }))

    expect(await screen.findByText('Невірний email або пароль')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Увійти' }))

    await waitFor(() => {
      expect(screen.queryByText('Невірний email або пароль')).not.toBeInTheDocument()
    })
  })

  it('throws a descriptive error when FormField is rendered without Form or control', () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

    expect(() =>
      render(
        <FormField
          name="email"
          render={({ field }) => <input {...field} aria-label="Orphan input" />}
        />,
      ),
    ).toThrow('FormField "email" must be used inside <Form> or receive a "control" prop.')

    consoleErrorSpy.mockRestore()
  })
})
