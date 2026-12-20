import { render, screen } from '@testing-library/react'

import { QuestionItem, type QuestionItemProps } from '@/components'

const PROPS: QuestionItemProps = {
  authorName: 'Ірина Мельник',
  authorInitials: 'ІМ',
  dateLabel: '2 години тому',
  question: 'З якого віку можна приходити?',
}

const ANSWER = {
  authorName: 'Арт-студія',
  badgeLabel: 'Організатор',
  dateLabel: '1 годину тому',
  text: 'З 5 років.',
}

const slot = (container: HTMLElement, name: string) =>
  container.querySelector(`[data-slot="${name}"]`)

describe('QuestionItem', () => {
  it('renders author, date and question', () => {
    const { container } = render(<QuestionItem {...PROPS} />)

    expect(container.querySelector('article')).toHaveClass(
      'flex-col',
      'gap-4',
      'p-6',
      'rounded-lg',
      'border-border-subtle',
    )
    expect(screen.getByText('ІМ')).toBeInTheDocument()
    expect(screen.getByText(PROPS.authorName)).toHaveClass('typo-label-m', 'text-text-primary')
    expect(screen.getByText(PROPS.dateLabel)).toHaveClass('typo-caption', 'text-text-muted')
    expect(screen.getByText(PROPS.question)).toHaveClass('typo-body-m', 'text-text-primary')
    expect(slot(container, 'actions')).not.toBeInTheDocument()
    expect(slot(container, 'answer')).not.toBeInTheDocument()
    expect(slot(container, 'answer-action')).not.toBeInTheDocument()
  })

  it('shows answerAction when there is no answer', () => {
    render(<QuestionItem {...PROPS} answerAction={<a href="#answer">Відповісти</a>} />)

    expect(screen.getByRole('link', { name: 'Відповісти' })).toBeInTheDocument()
  })

  it('shows the answer block and hides answerAction when answered', () => {
    const { container } = render(
      <QuestionItem {...PROPS} answer={ANSWER} answerAction={<a href="#answer">Відповісти</a>} />,
    )

    expect(screen.queryByRole('link', { name: 'Відповісти' })).not.toBeInTheDocument()
    expect(slot(container, 'answer')).toHaveClass('flex', 'gap-4', 'w-full')

    const bar = slot(container, 'answer-bar')
    expect(bar).toHaveClass('w-0.75', 'self-stretch', 'rounded-[2px]', 'bg-bg-accent')
    expect(bar).toHaveAttribute('aria-hidden', 'true')

    expect(screen.getByText(ANSWER.authorName)).toHaveClass('typo-label-m', 'text-text-brand')
    const badge = screen.getByText(ANSWER.badgeLabel)
    expect(badge).toHaveClass('bg-bg-primary-subtle', 'text-text-brand')
    expect(badge.querySelector('[aria-hidden="true"]')).toHaveClass('size-1.5', 'rounded-full')
    expect(screen.getByText(ANSWER.dateLabel)).toHaveClass('typo-caption', 'text-text-muted')
    expect(screen.getByText(ANSWER.text)).toHaveClass('typo-body-m', 'text-text-secondary')
  })

  it('renders moderation actions in the head', () => {
    const { container } = render(
      <QuestionItem
        {...PROPS}
        actions={
          <>
            <button>Приховати</button>
            <button>Видалити</button>
          </>
        }
      />,
    )

    const actions = slot(container, 'actions')
    expect(actions).toHaveClass('flex', 'gap-1')
    expect(actions).toContainElement(screen.getByRole('button', { name: 'Приховати' }))
    expect(actions).toContainElement(screen.getByRole('button', { name: 'Видалити' }))
  })
})
