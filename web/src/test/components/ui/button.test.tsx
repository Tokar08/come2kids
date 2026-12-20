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
      'transition-colors',
      'duration-150',
      'ease-out',
      'focus-visible:shadow-focus-ring',
      'bg-bg-accent',
      'text-text-primary',
      'h-12.5',
      'px-6',
      'typo-button-l',
    )
  })

  it.each<[ButtonSize, string[]]>([
    ['l', ['h-12.5', 'px-6', 'typo-button-l']],
    ['m', ['h-10', 'px-5', 'typo-button-m']],
  ])('applies size %s classes', (size, classes) => {
    render(<Button size={size}>Label</Button>)

    expect(screen.getByRole('button')).toHaveClass(...classes)
  })

  it.each<[ButtonVariant, string[]]>([
    [
      'primary',
      [
        'bg-bg-accent',
        'text-text-primary',
        'enabled:hover:bg-bg-accent-hover',
        'enabled:active:bg-bg-accent-pressed',
        'disabled:bg-bg-disabled',
        'disabled:text-text-disabled',
      ],
    ],
    [
      'brand',
      [
        'bg-bg-primary',
        'text-text-on-primary',
        'enabled:hover:bg-bg-primary-hover',
        'enabled:active:bg-bg-primary-pressed',
        'disabled:bg-bg-disabled',
        'disabled:text-text-disabled',
      ],
    ],
    [
      'secondary',
      [
        'border-2',
        'border-border-accent',
        'bg-transparent',
        'text-text-primary',
        'enabled:hover:bg-bg-accent-subtle',
        'enabled:active:bg-bg-accent-subtle',
        'disabled:border-border-default',
        'disabled:text-text-disabled',
      ],
    ],
    [
      'ghost',
      [
        'bg-transparent',
        'text-text-brand',
        'enabled:hover:bg-bg-subtle',
        'enabled:hover:text-text-brand-hover',
        'enabled:active:bg-bg-accent-subtle',
        'enabled:active:text-text-brand-hover',
        'disabled:text-text-disabled',
      ],
    ],
    [
      'danger',
      [
        'border-2',
        'border-border-danger',
        'bg-transparent',
        'text-text-danger',
        'enabled:hover:bg-bg-danger',
        'enabled:active:bg-bg-danger-solid',
        'enabled:active:text-text-on-primary',
        'disabled:border-border-default',
        'disabled:text-text-disabled',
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
    expect(button).toHaveClass('disabled:cursor-not-allowed', 'disabled:text-text-disabled')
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
    expect(button).toHaveClass('w-full', 'bg-bg-primary', 'h-10', 'mt-4')
  })
})
