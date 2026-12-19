import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Chip } from '@/components'

function ToggleChip({ disabled }: { disabled?: boolean }) {
  const [selected, setSelected] = useState(false)

  return (
    <Chip selected={selected} disabled={disabled} onClick={() => setSelected((value) => !value)}>
      Музика
    </Chip>
  )
}

describe('Chip', () => {
  it('is a type="button" toggle with aria-pressed', () => {
    render(<Chip>Музика</Chip>)

    const chip = screen.getByRole('button', { name: 'Музика' })
    expect(chip).toHaveAttribute('type', 'button')
    expect(chip).toHaveAttribute('aria-pressed', 'false')
  })

  it('reflects selected in aria-pressed', () => {
    render(<Chip selected>Музика</Chip>)

    expect(screen.getByRole('button', { name: 'Музика' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('toggles through the onClick callback', async () => {
    const user = userEvent.setup()
    render(<ToggleChip />)

    const chip = screen.getByRole('button', { name: 'Музика' })
    await user.click(chip)
    expect(chip).toHaveAttribute('aria-pressed', 'true')
    await user.click(chip)
    expect(chip).toHaveAttribute('aria-pressed', 'false')
  })

  it('toggles with Enter and Space', async () => {
    const user = userEvent.setup()
    render(<ToggleChip />)

    const chip = screen.getByRole('button', { name: 'Музика' })
    await user.tab()
    expect(chip).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(chip).toHaveAttribute('aria-pressed', 'true')
    await user.keyboard(' ')
    expect(chip).toHaveAttribute('aria-pressed', 'false')
  })

  it('does not call onClick when disabled', async () => {
    const user = userEvent.setup()
    const handleClick = jest.fn()
    render(
      <Chip disabled onClick={handleClick}>
        Музика
      </Chip>,
    )

    const chip = screen.getByRole('button', { name: 'Музика' })
    expect(chip).toBeDisabled()
    await user.click(chip)
    expect(handleClick).not.toHaveBeenCalled()
  })

  it('applies default state classes with hover only when enabled', () => {
    render(<Chip count={12}>Музика</Chip>)

    const chip = screen.getByRole('button', { name: 'Музика 12' })
    expect(chip).toHaveClass(
      'h-10',
      'px-4',
      'gap-2',
      'rounded-full',
      'border-2',
      'typo-label-m',
      'border-border-default',
      'bg-transparent',
      'text-text-primary',
      'enabled:hover:bg-bg-accent-subtle',
      'enabled:hover:border-border-accent',
      'focus-visible:shadow-focus-ring',
    )
    expect(screen.getByText('12')).toHaveClass('typo-label-s', 'text-text-muted')
  })

  it('applies selected state classes without hover styles', () => {
    render(
      <Chip selected count={3}>
        Музика
      </Chip>,
    )

    const chip = screen.getByRole('button', { name: 'Музика 3' })
    expect(chip).toHaveClass('border-border-brand', 'bg-bg-primary', 'text-text-on-primary')
    expect(chip.className).not.toContain('hover:')
    expect(screen.getByText('3')).toHaveClass('text-text-on-primary')
  })

  it('applies disabled state classes, even when selected', () => {
    render(
      <Chip selected disabled count="99+">
        Музика
      </Chip>,
    )

    const chip = screen.getByRole('button', { name: 'Музика 99+' })
    expect(chip).toHaveClass('border-border-subtle', 'bg-bg-disabled', 'text-text-disabled')
    expect(chip).not.toHaveClass('bg-bg-primary')
    expect(chip.className).not.toContain('hover:')
    expect(screen.getByText('99+')).toHaveClass('text-text-muted')
  })

  it('renders a decorative leading icon', () => {
    render(<Chip icon={<svg data-testid="chip-icon" />}>Музика</Chip>)

    const wrapper = screen.getByTestId('chip-icon').parentElement
    expect(wrapper).toHaveAttribute('aria-hidden', 'true')
    expect(wrapper).toHaveClass('size-4.5')
  })
})
