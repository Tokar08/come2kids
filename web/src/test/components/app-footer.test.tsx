import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import { AppFooter } from '@/components'

const EXPECTED_LINKS = [
  { label: 'Події', href: '/events' },
  { label: 'Організації', href: '/organizations' },
  { label: 'Питання та відповіді', href: '/faq' },
  { label: 'Створити організацію', href: '/organizations/create' },
  { label: 'Кабінет організації', href: '/organizations/my' },
  { label: 'Увійти', href: '/login' },
  { label: 'Реєстрація', href: '/register' },
  { label: 'Відновити пароль', href: '/forgot-password' },
]

function renderFooter() {
  return render(
    <MemoryRouter>
      <AppFooter />
    </MemoryRouter>,
  )
}

describe('AppFooter', () => {
  it('renders a contentinfo landmark', () => {
    renderFooter()

    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  it('renders the logo with alt text', () => {
    renderFooter()

    expect(screen.getByAltText('Come2Kids')).toBeInTheDocument()
  })

  it('renders all section titles', () => {
    renderFooter()

    expect(screen.getByText('Платформа')).toBeInTheDocument()
    expect(screen.getByText('Організаторам')).toBeInTheDocument()
    expect(screen.getByText('Акаунт')).toBeInTheDocument()
  })

  it('renders all links with hrefs matching the constants', () => {
    renderFooter()

    for (const { label, href } of EXPECTED_LINKS) {
      expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', href)
    }
  })

  it('renders the current year in the copyright', () => {
    renderFooter()

    expect(
      screen.getByText(`© ${new Date().getFullYear()} Come2Kids. Усі права захищено.`),
    ).toBeInTheDocument()
  })
})
