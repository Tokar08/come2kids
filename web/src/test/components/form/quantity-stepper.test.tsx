import { fireEvent, render, screen } from '@testing-library/react'
import { QuantityStepper } from '@/components'

describe('QuantityStepper', () => {
  it('increments and decrements within bounds', () => {
    const handleChange = jest.fn()
    render(<QuantityStepper value={2} min={1} max={10} onChange={handleChange} />)

    expect(screen.getByText('2')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Збільшити кількість' }))
    expect(handleChange).toHaveBeenCalledWith(3)

    fireEvent.click(screen.getByRole('button', { name: 'Зменшити кількість' }))
    expect(handleChange).toHaveBeenCalledWith(1)
  })

  it('uses aria-disabled at min and max bounds so focus is preserved', () => {
    const handleChange = jest.fn()
    const { rerender } = render(
      <QuantityStepper value={1} min={1} max={10} onChange={handleChange} />,
    )

    const decrease = screen.getByRole('button', { name: 'Зменшити кількість' })
    const increase = screen.getByRole('button', { name: 'Збільшити кількість' })

    decrease.focus()
    expect(decrease).not.toBeDisabled()
    expect(decrease).toHaveAttribute('aria-disabled', 'true')
    expect(increase).toHaveAttribute('aria-disabled', 'false')
    expect(decrease).toHaveFocus()

    fireEvent.click(decrease)
    expect(handleChange).not.toHaveBeenCalled()

    rerender(<QuantityStepper value={10} min={1} max={10} onChange={handleChange} />)

    expect(decrease).toHaveAttribute('aria-disabled', 'false')
    expect(increase).not.toBeDisabled()
    expect(increase).toHaveAttribute('aria-disabled', 'true')

    fireEvent.click(increase)
    expect(handleChange).not.toHaveBeenCalled()
  })

  it('clamps to valid range when stepping from an out-of-bounds value', () => {
    const handleChange = jest.fn()
    const { rerender } = render(
      <QuantityStepper value={15} min={1} max={10} onChange={handleChange} />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Зменшити кількість' }))
    expect(handleChange).toHaveBeenCalledWith(10)

    handleChange.mockClear()
    rerender(<QuantityStepper value={-5} min={1} max={10} onChange={handleChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'Збільшити кількість' }))
    expect(handleChange).toHaveBeenCalledWith(1)
  })

  it('disables both buttons and mutes value when disabled', () => {
    render(<QuantityStepper value={2} min={1} max={10} disabled onChange={() => {}} />)

    expect(screen.getByRole('button', { name: 'Зменшити кількість' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Збільшити кількість' })).toBeDisabled()
    expect(screen.getByText('2')).toHaveClass('text-ink-400')
  })
})
