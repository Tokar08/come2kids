import { render, screen } from '@testing-library/react'
import { ReviewCard } from '@/components'

const baseProps = {
  initials: 'ОК',
  authorName: 'Олена Коваль',
  dateText: '10 грудня 2026',
  rating: 5,
  ratingLabel: 'Оцінка 5 з 5',
  text: 'Діти у захваті!',
}

describe('ReviewCard', () => {
  it('renders the initials, author, date and text', () => {
    render(<ReviewCard {...baseProps} />)

    expect(screen.getByText('ОК')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Олена Коваль' })).toBeInTheDocument()
    expect(screen.getByText('10 грудня 2026')).toBeInTheDocument()
    expect(screen.getByText('Діти у захваті!')).toBeInTheDocument()
  })

  it('renders the labelled rating stars', () => {
    render(<ReviewCard {...baseProps} />)

    const stars = screen.getByRole('img', { name: 'Оцінка 5 з 5' })
    const filled = Array.from(stars.querySelectorAll('svg')).filter(
      (star) => star.getAttribute('fill') === 'currentColor',
    )
    expect(filled).toHaveLength(5)
  })
})
