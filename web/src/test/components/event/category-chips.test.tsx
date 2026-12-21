import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CategoryChips } from '@/components'

const items = [
  { id: 'all', label: 'Усі', count: 12 },
  { id: '1', label: 'Театр', count: 5 },
  { id: '2', label: 'Майстер-класи', count: 7 },
]

const baseProps = {
  items,
  activeId: '1',
  ariaLabel: 'Категорії подій',
}

describe('CategoryChips', () => {
  it('renders a labelled group of buttons with counters and aria-pressed', () => {
    render(<CategoryChips {...baseProps} onSelect={jest.fn()} />)

    const group = screen.getByRole('group', { name: 'Категорії подій' })
    expect(within(group).getAllByRole('button')).toHaveLength(3)
    expect(screen.getByRole('button', { name: /Театр/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /Усі/ })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText('5')).toBeInTheDocument()
    expect(screen.getByText('12')).toBeInTheDocument()
  })

  it('marks the active chip with the brand style', () => {
    render(<CategoryChips {...baseProps} onSelect={jest.fn()} />)

    expect(screen.getByRole('button', { name: /Театр/ })).toHaveClass('bg-brand', 'border-brand')
    expect(screen.getByRole('button', { name: /Усі/ })).not.toHaveClass('bg-brand')
  })

  it('calls onSelect with the chip id on click', async () => {
    const user = userEvent.setup()
    const onSelect = jest.fn()
    render(<CategoryChips {...baseProps} onSelect={onSelect} />)

    await user.click(screen.getByRole('button', { name: /Майстер-класи/ }))

    expect(onSelect).toHaveBeenCalledWith('2')
  })
})
