import { render, screen } from '@testing-library/react'
import { EventQuestionCard } from '@/components'

const baseProps = {
  initials: 'І',
  authorName: 'Іван Петренко',
  dateText: '12 грудня 2026',
  text: 'Чи є паркування біля театру?',
}

describe('EventQuestionCard', () => {
  it('renders the author, date and question text', () => {
    render(<EventQuestionCard {...baseProps} />)

    expect(screen.getByRole('heading', { name: 'Іван Петренко' })).toBeInTheDocument()
    expect(screen.getByText('12 грудня 2026')).toBeInTheDocument()
    expect(screen.getByText('Чи є паркування біля театру?')).toBeInTheDocument()
    expect(screen.queryByText('Організатор')).not.toBeInTheDocument()
  })

  it('renders the organizer answer with the violet border and badge', () => {
    render(
      <EventQuestionCard
        {...baseProps}
        answer={{
          authorName: 'Студія «лина»',
          text: 'Так, є безкоштовне паркування.',
          dateText: '13 грудня 2026',
          badgeLabel: 'Організатор',
        }}
      />,
    )

    const badge = screen.getByText('Організатор')
    expect(badge).toHaveClass('bg-brand-subtle')
    expect(badge.parentElement?.parentElement).toHaveClass('border-l-4', 'border-brand')
    expect(screen.getByText('Так, є безкоштовне паркування.')).toBeInTheDocument()
    expect(screen.getByText('13 грудня 2026')).toBeInTheDocument()
  })

  it('renders the fresh badge when provided', () => {
    render(<EventQuestionCard {...baseProps} freshLabel="щойно" />)

    expect(screen.getByText('щойно')).toBeInTheDocument()
  })
})
