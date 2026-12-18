import { render, screen } from '@testing-library/react'

import { AuthCard } from '@/components'

describe('AuthCard', () => {
  it('renders heading, subtitle, children, and footer inside a labelled region', () => {
    render(
      <AuthCard
        title="Вхід"
        subtitle="Раді бачити вас знову!"
        footer={<span>Ще не маєте акаунта?</span>}
      >
        <form>
          <button type="submit">Увійти</button>
        </form>
      </AuthCard>,
    )

    const region = screen.getByRole('region', { name: 'Вхід' })
    expect(region).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Вхід' })).toBeInTheDocument()
    expect(screen.getByText('Раді бачити вас знову!')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Увійти' })).toBeInTheDocument()
    expect(screen.getByText('Ще не маєте акаунта?')).toBeInTheDocument()
  })

  it('omits optional subtitle and footer when not provided', () => {
    render(
      <AuthCard title="Перевірте пошту">
        <p>Лист надіслано.</p>
      </AuthCard>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Перевірте пошту' })).toBeInTheDocument()
    expect(screen.getByText('Лист надіслано.')).toBeInTheDocument()
    expect(screen.queryByText('Раді бачити вас знову!')).not.toBeInTheDocument()
  })

  it('merges custom className with base card styles', () => {
    render(
      <AuthCard title="Реєстрація" className="my-8">
        <div>Форма</div>
      </AuthCard>,
    )

    expect(screen.getByRole('region', { name: 'Реєстрація' })).toHaveClass(
      'max-w-[560px]',
      'rounded-lg',
      'my-8',
    )
  })
})
