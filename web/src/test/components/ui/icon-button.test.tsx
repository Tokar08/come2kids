import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { X } from 'lucide-react'

import { IconButton, type IconButtonSize, type IconButtonVariant } from '@/components'

describe('IconButton', () => {
  it('exposes the aria-label as accessible name and defaults to primary/l, type="button"', () => {
    render(<IconButton icon={X} aria-label="Закрити" />)

    const button = screen.getByRole('button', { name: 'Закрити' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveClass(
      'rounded-full',
      'size-12',
      'bg-accent',
      'text-ink-900',
      'transition-colors',
      'duration-150',
      'ease-out',
      'focus-visible:shadow-focus-ring',
    )
    const svg = button.querySelector('svg')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveClass('size-6')
  })

  it('requires aria-label at the type level', () => {
    // @ts-expect-error aria-label is required for icon-only buttons
    render(<IconButton icon={X} />)

    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it.each<[IconButtonSize, string, string]>([
    ['l', 'size-12', 'size-6'],
    ['m', 'size-10', 'size-5'],
    ['s', 'size-8', 'size-4.5'],
  ])('applies size %s box and icon classes', (size, boxClass, iconClass) => {
    render(<IconButton icon={X} aria-label="Закрити" size={size} />)

    const button = screen.getByRole('button', { name: 'Закрити' })
    expect(button).toHaveClass(boxClass)
    expect(button.querySelector('svg')).toHaveClass(iconClass)
  })

  it.each<[IconButtonVariant, string[]]>([
    [
      'primary',
      [
        'bg-accent',
        'text-ink-900',
        'enabled:hover:bg-accent-hover',
        'enabled:active:bg-accent-pressed',
        'disabled:bg-surface-muted',
        'disabled:text-ink-400',
      ],
    ],
    [
      'secondary',
      [
        'border-2',
        'border-accent',
        'text-ink-900',
        'enabled:hover:bg-accent-subtle',
        'enabled:active:bg-accent-subtle',
        'enabled:active:border-brand',
        'enabled:active:text-brand',
        'disabled:border-ink-200',
        'disabled:text-ink-400',
      ],
    ],
    [
      'ghost',
      [
        'bg-transparent',
        'text-ink-900',
        'enabled:hover:bg-surface-subtle',
        'enabled:active:bg-accent-subtle',
        'enabled:active:text-brand',
        'disabled:text-ink-400',
      ],
    ],
  ])('applies %s variant classes', (variant, classes) => {
    render(<IconButton icon={X} aria-label="Закрити" variant={variant} />)

    const button = screen.getByRole('button', { name: 'Закрити' })
    expect(button).toHaveClass(...classes)
    expect(button.className.split(' ').filter((cls) => /^(hover|active):/.test(cls))).toEqual([])
  })

  it.each(['{Enter}', ' '])('activates on keyboard %s', async (key) => {
    const user = userEvent.setup()
    const handleClick = jest.fn()

    render(<IconButton icon={X} aria-label="Закрити" onClick={handleClick} />)
    await user.tab()
    expect(screen.getByRole('button', { name: 'Закрити' })).toHaveFocus()
    await user.keyboard(key)

    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('does not call onClick when disabled', async () => {
    const user = userEvent.setup()
    const handleClick = jest.fn()

    render(<IconButton icon={X} aria-label="Закрити" disabled onClick={handleClick} />)
    const button = screen.getByRole('button', { name: 'Закрити' })
    expect(button).toBeDisabled()
    await user.click(button)
    button.focus()
    await user.keyboard('{Enter}')
    await user.keyboard(' ')

    expect(handleClick).not.toHaveBeenCalled()
  })
})
