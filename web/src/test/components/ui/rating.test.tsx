import { render, screen } from '@testing-library/react'

import { Rating } from '@/components'

const getStars = () =>
  Array.from(screen.getByRole('img', { name: 'Оцінка' }).querySelectorAll('svg'))

const countFilled = () =>
  getStars().filter((star) => star.classList.contains('fill-icon-accent')).length

describe('Rating', () => {
  it.each([0, 1, 2, 3, 4, 5])('renders %i filled stars out of 5', (value) => {
    render(<Rating value={value} label="Оцінка" />)

    const stars = getStars()
    expect(stars).toHaveLength(5)
    expect(countFilled()).toBe(value)
    stars.forEach((star) => expect(star).toHaveAttribute('aria-hidden', 'true'))
  })

  it.each([
    [-2, 0],
    [7, 5],
    [Number.NaN, 0],
  ])('clamps %p to %i filled stars', (value, expected) => {
    render(<Rating value={value} label="Оцінка" />)

    expect(countFilled()).toBe(expected)
  })

  it.each([
    [3.4, 3],
    [3.5, 4],
    [4.6, 5],
  ])('rounds %p to %i filled stars', (value, expected) => {
    render(<Rating value={value} label="Оцінка" />)

    expect(countFilled()).toBe(expected)
  })

  it('styles filled stars pink and empty stars muted', () => {
    render(<Rating value={1} label="Оцінка" />)

    const [filled, empty] = getStars()
    expect(filled).toHaveClass('size-5', 'fill-icon-accent', 'text-icon-accent')
    expect(empty).toHaveClass('size-5', 'text-icon-muted')
    expect(empty).not.toHaveClass('fill-icon-accent')
  })

  it('uses the label as the accessible name', () => {
    render(<Rating value={4} label="Рейтинг 4 з 5" />)

    expect(screen.getByRole('img', { name: 'Рейтинг 4 з 5' })).toHaveClass('gap-1')
  })
})
