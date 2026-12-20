import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TicketOption } from '@/components'

const baseProps = {
  name: 'Стандарт',
  metaText: 'Залишилось: 20',
  priceText: '350 грн / за квиток',
  selected: false,
  soldOut: false,
  soldOutLabel: 'Розпродано',
}

describe('TicketOption', () => {
  it('renders a radio with the name, meta and price', () => {
    render(<TicketOption {...baseProps} onSelect={jest.fn()} />)

    const radio = screen.getByRole('radio', { name: /Стандарт/ })
    expect(radio).toHaveAttribute('aria-checked', 'false')
    expect(screen.getByText('Залишилось: 20')).toBeInTheDocument()
    expect(screen.getByText('350 грн / за квиток')).toBeInTheDocument()
  })

  it('calls onSelect on click', async () => {
    const user = userEvent.setup()
    const onSelect = jest.fn()
    render(<TicketOption {...baseProps} onSelect={onSelect} />)

    await user.click(screen.getByRole('radio'))

    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it('marks the selected option with the brand border and check', () => {
    render(<TicketOption {...baseProps} selected onSelect={jest.fn()} />)

    const radio = screen.getByRole('radio')
    expect(radio).toHaveAttribute('aria-checked', 'true')
    expect(radio).toHaveClass('border-brand')
    expect(radio.querySelector('svg')).toBeInTheDocument()
  })

  it('disables the sold out option and shows the badge', async () => {
    const user = userEvent.setup()
    const onSelect = jest.fn()
    render(<TicketOption {...baseProps} soldOut onSelect={onSelect} />)

    const radio = screen.getByRole('radio')
    expect(radio).toBeDisabled()
    expect(screen.getByText('Розпродано')).toBeInTheDocument()

    await user.click(radio).catch(() => undefined)
    expect(onSelect).not.toHaveBeenCalled()
  })
})
