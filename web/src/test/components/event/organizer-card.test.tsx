import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { OrganizerCard } from '@/components'

function renderCard(props: Partial<Parameters<typeof OrganizerCard>[0]> = {}) {
  return render(
    <MemoryRouter>
      <OrganizerCard name="Театр «Світло»" {...props} />
    </MemoryRouter>,
  )
}

describe('OrganizerCard', () => {
  it('renders the name, address, metro and profile link', () => {
    renderCard({
      addressText: 'вул. Хрещатик, 1, Київ',
      metroText: 'м. Хрещатик',
      profileHref: '/organizations/svitlo',
      profileLabel: 'Профіль організації',
    })

    expect(screen.getByRole('heading', { name: 'Театр «Світло»' })).toBeInTheDocument()
    expect(screen.getByText('вул. Хрещатик, 1, Київ')).toBeInTheDocument()
    expect(screen.getByText('м. Хрещатик')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Профіль організації' })).toHaveAttribute(
      'href',
      '/organizations/svitlo',
    )
  })

  it('renders the avatar image when provided and the Building2 fallback otherwise', () => {
    const { rerender, container } = render(
      <MemoryRouter>
        <OrganizerCard name="Театр" avatarUrl="https://cdn.test/logo.png" />
      </MemoryRouter>,
    )
    expect(screen.getByRole('presentation')).toHaveAttribute('src', 'https://cdn.test/logo.png')

    rerender(
      <MemoryRouter>
        <OrganizerCard name="Театр" />
      </MemoryRouter>,
    )
    expect(screen.queryByRole('presentation')).not.toBeInTheDocument()
    const fallbackIcon = container.querySelector('.lucide-building-2')
    expect(fallbackIcon).toHaveClass('text-ink-600')
    expect(fallbackIcon).toHaveAttribute('width', '16')
    expect(container.querySelector('.lucide-users')).not.toBeInTheDocument()
  })

  it('renders the rating and events count', () => {
    renderCard({
      rating: 4.8,
      ratingLabel: 'Рейтинг організатора',
      eventsText: '12 подій',
    })

    expect(screen.getByRole('img', { name: 'Рейтинг організатора' })).toBeInTheDocument()
    expect(screen.getByText('4.8')).toBeInTheDocument()
    expect(screen.getByText('12 подій')).toBeInTheDocument()
  })

  it('renders the follow slot', () => {
    renderCard({ followSlot: <button type="button">Стежити</button> })

    expect(screen.getByRole('button', { name: 'Стежити' })).toBeInTheDocument()
  })
})
