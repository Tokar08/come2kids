import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Button } from '@/components'

describe('Button', () => {
  it('renders label and defaults to type="button"', () => {
    render(<Button>Увійти</Button>)

    const button = screen.getByRole('button', { name: 'Увійти' })
    expect(button).toBeInTheDocument()
    expect(button).toHaveAttribute('type', 'button')
    expect(button).not.toBeDisabled()
  })

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup()
    const handleClick = jest.fn()

    render(<Button onClick={handleClick}>Створити акаунт</Button>)
    await user.click(screen.getByRole('button', { name: 'Створити акаунт' }))

    expect(handleClick).toHaveBeenCalledTimes(1)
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

  it('renders leftIcon when not loading and hides it while loading', () => {
    const { rerender } = render(<Button leftIcon={<svg data-testid="login-icon" />}>Увійти</Button>)

    expect(screen.getByTestId('login-icon')).toBeInTheDocument()

    rerender(
      <Button isLoading leftIcon={<svg data-testid="login-icon" />}>
        Увійти
      </Button>,
    )

    expect(screen.queryByTestId('login-icon')).not.toBeInTheDocument()
  })

  it('applies fullWidth and variant classes', () => {
    render(
      <Button variant="brand" size="sm" fullWidth type="submit">
        Надіслати
      </Button>,
    )

    const button = screen.getByRole('button', { name: 'Надіслати' })
    expect(button).toHaveAttribute('type', 'submit')
    expect(button).toHaveClass('w-full', 'bg-brand', 'h-9')
  })
})
