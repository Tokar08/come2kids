import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RatingStars } from '@/components'

describe('RatingStars', () => {
  it('renders a labelled image with five stars in display mode', () => {
    render(<RatingStars value={4} label="Рейтинг 4 з 5" />)

    const group = screen.getByRole('img', { name: 'Рейтинг 4 з 5' })
    expect(group.querySelectorAll('svg')).toHaveLength(5)
  })

  it('fills stars by the rounded value', () => {
    render(<RatingStars value={3.7} label="Рейтинг" />)

    const stars = screen.getByRole('img').querySelectorAll('svg')
    const filled = Array.from(stars).filter((star) => star.getAttribute('fill') === 'currentColor')
    expect(filled).toHaveLength(4)
  })

  it('renders an interactive radiogroup with checked state', () => {
    render(
      <RatingStars
        value={3}
        label="Ваша оцінка"
        interactive
        onChange={jest.fn()}
        optionLabel={(star) => `${star} з 5`}
      />,
    )

    const group = screen.getByRole('radiogroup', { name: 'Ваша оцінка' })
    expect(within(group).getAllByRole('radio')).toHaveLength(5)
    expect(screen.getByRole('radio', { name: '3 з 5' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: '4 з 5' })).toHaveAttribute('aria-checked', 'false')
  })

  it('selects a star on click', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    render(
      <RatingStars
        value={0}
        label="Оцінка"
        interactive
        onChange={onChange}
        optionLabel={(star) => `${star} з 5`}
      />,
    )

    await user.click(screen.getByRole('radio', { name: '4 з 5' }))

    expect(onChange).toHaveBeenCalledWith(4)
  })

  it('moves the selection with arrow keys and follows focus', () => {
    const onChange = jest.fn()
    render(
      <RatingStars
        value={2}
        label="Оцінка"
        interactive
        onChange={onChange}
        optionLabel={(star) => `${star} з 5`}
      />,
    )

    const second = screen.getByRole('radio', { name: '2 з 5' })
    second.focus()
    fireEvent.keyDown(second, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledWith(3)
    expect(screen.getByRole('radio', { name: '3 з 5' })).toHaveFocus()

    fireEvent.keyDown(screen.getByRole('radio', { name: '3 з 5' }), { key: 'ArrowLeft' })
    expect(onChange).toHaveBeenCalledWith(2)
  })

  it('jumps to the first and last star with Home and End', () => {
    const onChange = jest.fn()
    render(
      <RatingStars
        value={3}
        label="Оцінка"
        interactive
        onChange={onChange}
        optionLabel={(star) => `${star} з 5`}
      />,
    )

    const third = screen.getByRole('radio', { name: '3 з 5' })
    fireEvent.keyDown(third, { key: 'End' })
    expect(onChange).toHaveBeenCalledWith(5)

    fireEvent.keyDown(third, { key: 'Home' })
    expect(onChange).toHaveBeenCalledWith(1)
  })
})
