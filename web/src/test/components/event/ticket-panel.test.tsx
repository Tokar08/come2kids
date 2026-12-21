import { useState } from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TicketPanel } from '@/components'

const options = [
  { id: 11, name: 'Стандарт', metaText: 'Залишилось: 20', priceText: '350 грн', soldOut: false },
  { id: 12, name: 'Пільговий', metaText: 'Залишилось: 5', priceText: '200 грн', soldOut: false },
  { id: 13, name: 'VIP', metaText: '', priceText: '900 грн', soldOut: true },
]

const baseProps = {
  title: 'Квитки',
  groupLabel: 'Типи квитків',
  options,
  selectedId: 11,
  quantity: 2,
  quantityMin: 1,
  quantityMax: 20,
  quantityLabel: 'Кількість',
  decreaseLabel: 'Зменшити кількість',
  increaseLabel: 'Збільшити кількість',
  totalLabel: 'Разом',
  totalText: '700 грн',
  purchaseLabel: 'Придбати квитки',
  purchaseDisabled: false,
  reserveNote: 'Квитки резервуються на 15 хвилин до оплати.',
  soldOutLabel: 'Розпродано',
}

describe('TicketPanel', () => {
  it('renders the ticket radiogroup with the sold out badge', () => {
    render(
      <TicketPanel
        {...baseProps}
        onSelect={jest.fn()}
        onQuantityChange={jest.fn()}
        onPurchase={jest.fn()}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Квитки' })).toBeInTheDocument()
    const group = screen.getByRole('radiogroup', { name: 'Типи квитків' })
    expect(within(group).getAllByRole('radio')).toHaveLength(3)
    expect(screen.getByRole('radio', { name: /Стандарт/ })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: /VIP/ })).toBeDisabled()
    expect(screen.getByText('Розпродано')).toBeInTheDocument()
  })

  it('selects an option on click', async () => {
    const user = userEvent.setup()
    const onSelect = jest.fn()
    render(
      <TicketPanel
        {...baseProps}
        onSelect={onSelect}
        onQuantityChange={jest.fn()}
        onPurchase={jest.fn()}
      />,
    )

    await user.click(screen.getByRole('radio', { name: /Пільговий/ }))

    expect(onSelect).toHaveBeenCalledWith(12)
  })

  it('moves the selection with arrow keys, skipping sold out options', () => {
    function KeyboardHarness() {
      const [selectedId, setSelectedId] = useState<number | null>(11)
      return (
        <TicketPanel
          {...baseProps}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onQuantityChange={jest.fn()}
          onPurchase={jest.fn()}
        />
      )
    }
    render(<KeyboardHarness />)

    const group = screen.getByRole('radiogroup')
    fireEvent.keyDown(group, { key: 'ArrowDown' })
    expect(screen.getByRole('radio', { name: /Пільговий/ })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: /Пільговий/ })).toHaveFocus()

    fireEvent.keyDown(group, { key: 'ArrowDown' })
    expect(screen.getByRole('radio', { name: /Стандарт/ })).toHaveAttribute('aria-checked', 'true')
  })

  it('changes the quantity with the stepper within min and max', async () => {
    const user = userEvent.setup()
    const onQuantityChange = jest.fn()
    render(
      <TicketPanel
        {...baseProps}
        onSelect={jest.fn()}
        onQuantityChange={onQuantityChange}
        onPurchase={jest.fn()}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Збільшити кількість' }))
    expect(onQuantityChange).toHaveBeenCalledWith(3)

    await user.click(screen.getByRole('button', { name: 'Зменшити кількість' }))
    expect(onQuantityChange).toHaveBeenCalledWith(1)
  })

  it('clamps the stepper at the boundaries', async () => {
    const user = userEvent.setup()
    const onQuantityChange = jest.fn()
    render(
      <TicketPanel
        {...baseProps}
        quantity={1}
        onSelect={jest.fn()}
        onQuantityChange={onQuantityChange}
        onPurchase={jest.fn()}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Зменшити кількість' }))
    expect(onQuantityChange).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Збільшити кількість' }))
    expect(onQuantityChange).toHaveBeenCalledWith(2)
  })

  it('shows the total, reserve note and disabled note with a disabled purchase button', () => {
    render(
      <TicketPanel
        {...baseProps}
        purchaseDisabled
        disabledNote="Усі квитки розпродано."
        onSelect={jest.fn()}
        onQuantityChange={jest.fn()}
        onPurchase={jest.fn()}
      />,
    )

    expect(screen.getByText('Разом')).toBeInTheDocument()
    expect(screen.getByText('700 грн')).toBeInTheDocument()
    expect(screen.getByText('Квитки резервуються на 15 хвилин до оплати.')).toBeInTheDocument()
    expect(screen.getByText('Усі квитки розпродано.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Придбати квитки' })).toBeDisabled()
  })

  it('calls onPurchase when enabled', async () => {
    const user = userEvent.setup()
    const onPurchase = jest.fn()
    render(
      <TicketPanel
        {...baseProps}
        onSelect={jest.fn()}
        onQuantityChange={jest.fn()}
        onPurchase={onPurchase}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Придбати квитки' }))

    expect(onPurchase).toHaveBeenCalledTimes(1)
  })
})
