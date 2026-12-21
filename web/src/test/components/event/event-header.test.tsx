import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { EventHeader } from '@/components'

const baseProps = {
  title: 'Театр тіней',
  chips: ['Театр', 'Офлайн', '6–12 років'],
  backLabel: 'Назад до каталогу',
  backHref: '/events',
  dateText: '25 грудня 2026, 14:00',
  ratingLabel: 'Рейтинг',
}

function renderHeader(props: Partial<Parameters<typeof EventHeader>[0]> = {}) {
  return render(
    <MemoryRouter>
      <EventHeader {...baseProps} {...props} />
    </MemoryRouter>,
  )
}

describe('EventHeader', () => {
  it('renders the back link, chips and title', () => {
    renderHeader()

    expect(screen.getByRole('link', { name: 'Назад до каталогу' })).toHaveAttribute(
      'href',
      '/events',
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Театр тіней' })).toBeInTheDocument()
    expect(screen.getByText('Театр')).toBeInTheDocument()
    expect(screen.getByText('Офлайн')).toBeInTheDocument()
    expect(screen.getByText('6–12 років')).toBeInTheDocument()
  })

  it('renders the meta row with date, timezone and address', () => {
    renderHeader({ timeZoneText: 'Europe/Kyiv', addressText: 'вул. Хрещатик, 1, Київ' })

    expect(screen.getByText('25 грудня 2026, 14:00')).toBeInTheDocument()
    expect(screen.getByText('(Europe/Kyiv)')).toBeInTheDocument()
    expect(screen.getByText('вул. Хрещатик, 1, Київ')).toBeInTheDocument()
  })

  it('renders the rating with the reviews count', () => {
    renderHeader({ rating: 4.5, reviewsText: '7 відгуків' })

    expect(screen.getByRole('img', { name: 'Рейтинг' })).toBeInTheDocument()
    expect(screen.getByText('4.5')).toBeInTheDocument()
    expect(screen.getByText('7 відгуків')).toBeInTheDocument()
  })

  it('shows the finished badge and hides the rating when absent', () => {
    renderHeader({ finishedBadge: 'Завершено' })

    expect(screen.getByText('Завершено')).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
