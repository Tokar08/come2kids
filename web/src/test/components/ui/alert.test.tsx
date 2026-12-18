import { render, screen } from '@testing-library/react'

import { Alert } from '@/components'

describe('Alert', () => {
  it('renders error alert with title, description, and role="alert"', () => {
    render(
      <Alert variant="error" title="Невірний email або пароль">
        Перевірте дані й спробуйте ще раз.
      </Alert>,
    )

    const alert = screen.getByRole('alert')
    expect(alert).toHaveClass('border-danger', 'bg-danger-subtle')
    expect(screen.getByText('Невірний email або пароль')).toBeInTheDocument()
    expect(screen.getByText('Перевірте дані й спробуйте ще раз.')).toBeInTheDocument()
  })

  it('renders success alert with role="status" and success styles', () => {
    render(
      <Alert variant="success" title="Лист надіслано">
        Перевірте свою пошту для підтвердження акаунта.
      </Alert>,
    )

    const status = screen.getByRole('status')
    expect(status).toHaveClass('border-success', 'bg-success-subtle')
    expect(screen.getByText('Лист надіслано')).toBeInTheDocument()
  })

  it('defaults to info variant and renders body without a title', () => {
    render(<Alert>Посилання дійсне протягом 15 хвилин.</Alert>)

    const status = screen.getByRole('status')
    expect(status).toHaveClass('border-brand', 'bg-brand-subtle')
    expect(screen.getByText('Посилання дійсне протягом 15 хвилин.')).toBeInTheDocument()
  })

  it('renders custom icon when provided', () => {
    render(
      <Alert variant="info" icon={<svg data-testid="custom-alert-icon" />} title="Інформація" />,
    )

    expect(screen.getByTestId('custom-alert-icon')).toBeInTheDocument()
  })
})
