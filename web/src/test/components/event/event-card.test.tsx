import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { CatalogEventCard } from '@/components'

const baseProps = {
  title: 'Театр тіней «Світло»',
  imageAlt: 'Театр тіней «Світло»',
  categoryChip: 'Театр',
  formatChip: 'Офлайн',
  dateText: 'сб, 12 груд · 11:00–13:00',
  locationText: 'вул. Хрещатик, 1, Київ',
  organizerName: 'Театр «Світло»',
  rating: 4.8,
  ratingLabel: 'Рейтинг',
  reviewsText: '23 відгуки',
  detailsHref: '/events/7',
  detailsLabel: 'Детальніше',
}

function renderCard(props: Partial<Parameters<typeof CatalogEventCard>[0]> = {}) {
  return render(
    <MemoryRouter>
      <CatalogEventCard {...baseProps} {...props} />
    </MemoryRouter>,
  )
}

describe('CatalogEventCard', () => {
  it('renders image, token-colored chips, Rubik brand title and meta rows', () => {
    renderCard({ imageUrl: 'https://cdn.test/hero.jpg' })

    expect(screen.getByRole('img', { name: 'Театр тіней «Світло»' })).toHaveAttribute(
      'src',
      'https://cdn.test/hero.jpg',
    )
    expect(screen.getByText('Театр')).toHaveClass('bg-brand-subtle', 'text-brand')
    expect(screen.getByText('Офлайн')).toHaveClass('bg-surface-subtle', 'text-ink-600')

    const title = screen.getByRole('heading', { name: 'Театр тіней «Світло»' })
    expect(title).toHaveClass(
      'font-heading',
      'text-[22px]',
      'font-semibold',
      'leading-[130%]',
      'text-brand',
    )

    expect(screen.getByText('сб, 12 груд · 11:00–13:00')).toBeInTheDocument()
    expect(screen.getByText('вул. Хрещатик, 1, Київ')).toBeInTheDocument()
    expect(screen.getByText('Театр «Світло»')).toBeInTheDocument()
  })

  it('uses the Building2 organizer icon instead of the people group', () => {
    const { container } = renderCard()

    const icon = container.querySelector('.lucide-building-2')
    expect(icon).toHaveClass('text-text-secondary')
    expect(icon).toHaveAttribute('width', '16')
    expect(container.querySelector('.lucide-users')).not.toBeInTheDocument()
  })

  it('renders meta rows and reviews in the secondary token color with body-s typography', () => {
    const { container } = renderCard()

    const meta = container.querySelector('.typo-body-s')
    expect(meta).toHaveClass('text-text-secondary')
    expect(meta).toHaveTextContent('сб, 12 груд · 11:00–13:00')
    expect(meta).toHaveTextContent('вул. Хрещатик, 1, Київ')
    expect(meta).toHaveTextContent('Театр «Світло»')

    expect(screen.getByText('(23 відгуки)')).toHaveClass('typo-body-s', 'text-text-secondary')
    expect(screen.getByText('4.8')).toHaveClass('font-bold')
  })

  it('renders the rating and the sm details button in one bottom row', () => {
    renderCard()

    const rating = screen.getByRole('img', { name: 'Рейтинг' })
    expect(rating).toHaveTextContent('4.8 (23 відгуки)')
    expect(rating.querySelector('svg')).toHaveClass('text-accent')
    expect(screen.getByText('4.8')).toHaveClass('font-bold')
    expect(screen.getByText('(23 відгуки)')).toHaveClass('text-text-secondary')

    const link = screen.getByRole('link', { name: 'Детальніше' })
    expect(rating.parentElement).toBe(link.parentElement)
    expect(rating.parentElement).toHaveClass('justify-between')
    expect(link).toHaveAttribute('href', '/events/7')
    expect(link).toHaveClass('h-9', 'px-4', 'text-sm', 'bg-accent', 'text-on-accent')
  })

  it('renders the rating row with zero fallback values', () => {
    renderCard({ rating: 0, reviewsText: '0 відгуків' })

    expect(screen.getByRole('img', { name: 'Рейтинг' })).toHaveTextContent('0.0 (0 відгуків)')
  })

  it('shows the violet placeholder with only the 48px icon and no text', () => {
    const { container } = renderCard()

    expect(screen.queryByText('Зображення незабаром')).not.toBeInTheDocument()
    const placeholder = container.querySelector('article > div:first-child')
    expect(placeholder).toHaveClass('bg-brand-subtle')
    expect(placeholder?.textContent).toBe('')
    const icon = placeholder?.querySelector('svg')
    expect(icon).toHaveAttribute('width', '48')
    expect(icon).toHaveAttribute('height', '48')
    expect(icon).toHaveClass('text-brand')
  })

  it('navigates to the event page via the details link', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<CatalogEventCard {...baseProps} />} />
          <Route path="/events/:id" element={<div>event details page</div>} />
        </Routes>
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('link', { name: 'Детальніше' }))

    expect(screen.getByText('event details page')).toBeInTheDocument()
  })
})
