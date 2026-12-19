import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Button, type ButtonSize, type ButtonVariant } from '@/components'

describe('Button', () => {
  it('renders label with primary/l defaults and type="button"', () => {
    render(<Button>Увійти</Button>)

    const button = screen.getByRole('button', { name: 'Увійти' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button).not.toBeDisabled()
    expect(button).toHaveClass(
      'inline-flex',
      'items-center',
      'justify-center',
      'gap-2',
      'rounded-full',
      'font-heading',
      'font-medium',
      'leading-none',
      'transition-colors',
      'duration-150',
      'ease-out',
      'focus-visible:shadow-focus-ring',
      'bg-accent',
      'text-ink-900',
      'h-12.5',
      'px-6',
      'text-lg',
    )
  })

  it.each<[ButtonSize, string[]]>([
    ['l', ['h-12.5', 'px-6', 'text-lg']],
    ['m', ['h-10', 'px-5', 'text-base']],
  ])('applies size %s classes', (size, classes) => {
    render(<Button size={size}>Label</Button>)

    expect(screen.getByRole('button')).toHaveClass(...classes)
  })

  it.each<[ButtonVariant, string[]]>([
    [
      'primary',
      [
        'bg-accent',
        'text-ink-900',
        'enabled:hover:bg-accent-hover',
        'enabled:active:bg-accent-pressed',
        'disabled:bg-surface-muted',
        'disabled:text-ink-200',
      ],
    ],
    [
      'brand',
      [
        'bg-brand',
        'text-on-brand',
        'enabled:hover:bg-brand-hover',
        'enabled:active:bg-brand-pressed',
        'disabled:bg-surface-muted',
        'disabled:text-ink-200',
      ],
    ],
    [
      'secondary',
      [
        'border-2',
        'border-accent',
        'bg-transparent',
        'text-ink-900',
        'enabled:hover:bg-accent-subtle',
        'enabled:active:bg-accent-subtle',
        'disabled:border-ink-400',
        'disabled:text-ink-200',
      ],
    ],
    [
      'ghost',
      [
        'bg-transparent',
        'text-brand',
        'enabled:hover:bg-surface-subtle',
        'enabled:hover:text-brand-pressed',
        'enabled:active:bg-accent-subtle',
        'enabled:active:text-brand-pressed',
        'disabled:text-ink-200',
      ],
    ],
    [
      'danger',
      [
        'border-2',
        'border-danger',
        'bg-transparent',
        'text-danger',
        'enabled:hover:bg-danger-subtle',
        'enabled:active:bg-danger',
        'enabled:active:text-on-brand',
        'disabled:border-ink-400',
        'disabled:text-ink-200',
      ],
    ],
  ])('applies %s variant classes', (variant, classes) => {
    render(<Button variant={variant}>Label</Button>)

    expect(screen.getByRole('button')).toHaveClass(...classes)
  })

  it('scopes hover/active styles to enabled state so disabled styles win', () => {
    render(
      <Button variant="danger" disabled>
        Видалити
      </Button>,
    )

    const button = screen.getByRole('button', { name: 'Видалити' })
    expect(button).toBeDisabled()
    expect(button).toHaveClass('disabled:cursor-not-allowed', 'disabled:text-ink-200')
    const unscoped = button.className.split(' ').filter((cls) => /^(hover|active):/.test(cls))
    expect(unscoped).toEqual([])
  })

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup()
    const handleClick = jest.fn()

    render(<Button onClick={handleClick}>Створити акаунт</Button>)
    await user.click(screen.getByRole('button', { name: 'Створити акаунт' }))

    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it.each(['{Enter}', ' '])('activates on keyboard %s', async (key) => {
    const user = userEvent.setup()
    const handleClick = jest.fn()

    render(<Button onClick={handleClick}>Label</Button>)
    await user.tab()
    expect(screen.getByRole('button')).toHaveFocus()
    await user.keyboard(key)

    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('does not call onClick when disabled (click or keyboard)', async () => {
    const user = userEvent.setup()
    const handleClick = jest.fn()

    render(
      <Button disabled onClick={handleClick}>
        Label
      </Button>,
    )
    const button = screen.getByRole('button')
    await user.click(button)
    button.focus()
    await user.keyboard('{Enter}')
    await user.keyboard(' ')

    expect(handleClick).not.toHaveBeenCalled()
  })

  it('disables button and sets aria-busy when isLoading is true', async () => {
    const user = userEvent.setup()
    const handleClick = jest.fn()

    render(
      <Button isLoading onClick={handleClick}>
        Увійти
      </Button>,
    )

    const button = screen.getByRole('button', { name: 'Увійти' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')

    await user.click(button)
    expect(handleClick).not.toHaveBeenCalled()
  })

  it('renders leading and trailing icons in aria-hidden slots sized per size', () => {
    const { container, rerender } = render(
      <Button
        leadingIcon={<svg data-testid="leading" />}
        trailingIcon={<svg data-testid="trailing" />}
      >
        Далі
      </Button>,
    )

    const leadingSlot = screen.getByTestId('leading').parentElement
    const trailingSlot = screen.getByTestId('trailing').parentElement
    expect(leadingSlot).toHaveAttribute('aria-hidden', 'true')
    expect(trailingSlot).toHaveAttribute('aria-hidden', 'true')
    expect(leadingSlot).toHaveClass('size-5.5', '[&>svg]:size-full')
    expect(trailingSlot).toHaveClass('size-5.5', '[&>svg]:size-full')
    expect(screen.getByRole('button', { name: 'Далі' })).toBeInTheDocument()

    rerender(
      <Button size="m" leadingIcon={<svg data-testid="leading" />}>
        Далі
      </Button>,
    )
    expect(screen.getByTestId('leading').parentElement).toHaveClass('size-4.5')
    expect(container.querySelector('[data-slot="spinner"]')).not.toBeInTheDocument()
  })

  it('replaces the leading icon with a spinner while loading, keeping the trailing icon', () => {
    const { container } = render(
      <Button
        isLoading
        leadingIcon={<svg data-testid="leading" />}
        trailingIcon={<svg data-testid="trailing" />}
      >
        Увійти
      </Button>,
    )

    expect(screen.queryByTestId('leading')).not.toBeInTheDocument()
    expect(screen.getByTestId('trailing')).toBeInTheDocument()
    const spinner = container.querySelector('[data-slot="spinner"]')
    expect(spinner).toHaveAttribute('aria-hidden', 'true')
    expect(spinner).toHaveClass('size-5.5')
  })

  it('applies fullWidth and forwards type and className', () => {
    render(
      <Button variant="brand" size="m" fullWidth type="submit" className="mt-4">
        Надіслати
      </Button>,
    )

    const button = screen.getByRole('button', { name: 'Надіслати' })
    expect(button).toHaveAttribute('type', 'submit')
    expect(button).toHaveClass('w-full', 'bg-brand', 'h-10', 'mt-4')
  })
})
