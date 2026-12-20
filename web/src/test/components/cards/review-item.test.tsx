import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { ReviewItem, type ReviewItemProps } from '@/components'

const PROPS: ReviewItemProps = {
  authorName: 'Олена Коваль',
  authorInitials: 'ОК',
  dateLabel: '3 дні тому',
  rating: 4,
  ratingLabel: 'Оцінка 4 з 5',
  text: 'Дитині дуже сподобалось!',
}

describe('ReviewItem', () => {
  it('renders author, date, rating and text with spec styles', () => {
    const { container } = render(<ReviewItem {...PROPS} />)

    const root = container.querySelector('article')
    expect(root).toHaveClass('flex-col', 'gap-4', 'p-6', 'rounded-lg', 'border-border-subtle')
    expect(root).not.toHaveClass('hover:shadow-elevation-2')

    expect(screen.getByText('ОК').parentElement).toHaveClass('size-10')
    expect(screen.getByText(PROPS.authorName)).toHaveClass('typo-label-m', 'text-text-primary')
    expect(screen.getByText(PROPS.dateLabel)).toHaveClass('typo-caption', 'text-text-muted')
    expect(screen.getByText(PROPS.text)).toHaveClass('typo-body-m', 'text-text-primary')

    const rating = screen.getByRole('img', { name: 'Оцінка 4 з 5' })
    expect(rating.querySelectorAll('svg.fill-icon-accent')).toHaveLength(4)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('renders the actions slot next to the rating', async () => {
    const user = userEvent.setup()
    const onEdit = jest.fn()
    render(
      <ReviewItem
        {...PROPS}
        actions={
          <>
            <button onClick={onEdit}>Редагувати</button>
            <button>Видалити</button>
          </>
        }
      />,
    )

    const edit = screen.getByRole('button', { name: 'Редагувати' })
    expect(edit.parentElement).toBe(
      screen.getByRole('img', { name: PROPS.ratingLabel }).parentElement,
    )
    expect(screen.getByRole('button', { name: 'Видалити' })).toBeInTheDocument()

    await user.click(edit)
    expect(onEdit).toHaveBeenCalledTimes(1)
  })
})
