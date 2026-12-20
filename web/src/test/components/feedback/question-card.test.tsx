import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { AnswerForm, QuestionCard, initialsOf, relativeTime } from '@/components'

describe('QuestionCard', () => {
  it('shows author, answers and moderation actions', async () => {
    const onHide = jest.fn()
    const onAnswer = jest.fn()
    render(
      <QuestionCard
        author={{ firstName: 'Андрій', lastName: 'Мельник' }}
        time="2 дні тому"
        text="Як повернути кошти?"
        answers={[
          { id: 1, authorName: 'Come2Kids', roleLabel: 'Модератор', time: 'вчора', text: 'Так' },
        ]}
        answerLabel="Відповісти"
        onAnswer={onAnswer}
        hideLabel="Приховати питання"
        onHide={onHide}
      />,
    )

    expect(screen.getByText('Андрій Мельник')).toBeInTheDocument()
    expect(screen.getByText('АМ')).toBeInTheDocument()
    expect(screen.getByText('Модератор')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Видалити питання' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Приховати питання' }))
    await userEvent.click(screen.getByRole('button', { name: 'Відповісти' }))
    expect(onHide).toHaveBeenCalledTimes(1)
    expect(onAnswer).toHaveBeenCalledTimes(1)
  })
})

describe('AnswerForm', () => {
  const props = {
    label: 'Відповідь від Come2Kids',
    submitLabel: 'Опублікувати відповідь',
    cancelLabel: 'Скасувати',
    requiredMessage: 'Напишіть відповідь',
    onCancel: jest.fn(),
    errorMessageOf: () => 'Помилка сервера',
  }

  it('requires text before sending', async () => {
    const onSubmit = jest.fn()
    render(<AnswerForm {...props} onSubmit={onSubmit} />)
    await userEvent.click(screen.getByRole('button', { name: 'Опублікувати відповідь' }))
    expect(screen.getByText('Напишіть відповідь')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('sends trimmed text and shows a failed request', async () => {
    const onSubmit = jest.fn().mockRejectedValue(new Error('boom'))
    render(<AnswerForm {...props} onSubmit={onSubmit} />)
    await userEvent.type(screen.getByLabelText('Відповідь від Come2Kids'), '  Так, у січні  ')
    await userEvent.click(screen.getByRole('button', { name: 'Опублікувати відповідь' }))
    expect(onSubmit).toHaveBeenCalledWith('Так, у січні')
    expect(await screen.findByText('Помилка сервера')).toBeInTheDocument()
  })
})

describe('relativeTime / initialsOf', () => {
  const now = new Date('2026-12-07T12:00:00Z')

  it('formats past moments relative to now', () => {
    expect(relativeTime('2026-12-05T12:00:00Z', 'uk', now)).toBe('позавчора')
    // ICU spells «yesterday» as «учора» or «вчора» depending on the Node version.
    expect(relativeTime('2026-12-06T12:00:00Z', 'uk', now)).toMatch(/^[ув]чора$/)
    expect(relativeTime('2026-12-07T11:59:50Z', 'en', now)).toBe('this minute')
  })

  it('builds initials and falls back to ?', () => {
    expect(initialsOf('Олена', 'Коваль')).toBe('ОК')
    expect(initialsOf(null, null)).toBe('?')
  })
})
