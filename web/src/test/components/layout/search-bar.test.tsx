import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Search } from '@/components'

const searchProps = {
  placeholder: 'Знайти подію за назвою…',
  buttonLabel: 'Знайти',
  ariaLabel: 'Пошук подій',
}

function ControlledSearch({ onSubmit }: { onSubmit: (value: string) => void }) {
  const [value, setValue] = useState('')
  return <Search {...searchProps} value={value} onChange={setValue} onSubmit={onSubmit} />
}

describe('Search', () => {
  it('renders the input and the button with labels from props', () => {
    render(<Search {...searchProps} onSubmit={jest.fn()} />)

    const input = screen.getByRole('searchbox', { name: 'Пошук подій' })
    expect(input).toHaveAttribute('placeholder', 'Знайти подію за назвою…')
    expect(screen.getByRole('button', { name: 'Знайти' })).toBeInTheDocument()
    expect(screen.getByRole('search').querySelector('svg')).toBeInTheDocument()
  })

  it('exposes the hover and focus states of the kit', () => {
    render(<Search {...searchProps} onSubmit={jest.fn()} />)

    const input = screen.getByRole('searchbox')
    expect(input.parentElement).toHaveClass('focus-within:shadow-focus-ring', 'hover:border-accent')
    expect(input).toHaveClass('pr-28')

    const button = screen.getByRole('button', { name: 'Знайти' })
    expect(button).toHaveClass(
      'rounded-full',
      'absolute',
      'right-1',
      'top-1',
      'bottom-1',
      'h-auto',
      'px-5!',
      'enabled:hover:bg-bg-primary-hover',
      'focus-visible:shadow-focus-ring',
    )
    expect(button.parentElement).toHaveClass('relative', 'flex-1')
    expect(screen.getByRole('search').contains(button)).toBe(true)
  })

  it('prints the typed value using the internal state fallback', async () => {
    const user = userEvent.setup()
    render(<Search {...searchProps} onSubmit={jest.fn()} />)

    await user.type(screen.getByRole('searchbox'), 'театр')

    expect(screen.getByRole('searchbox')).toHaveValue('театр')
  })

  it('calls onChange with the typed value in controlled mode', async () => {
    const user = userEvent.setup()
    const handleSubmit = jest.fn()
    render(<ControlledSearch onSubmit={handleSubmit} />)

    await user.type(screen.getByRole('searchbox'), 'театр')

    expect(screen.getByRole('searchbox')).toHaveValue('театр')
  })

  it('submits the current value on Enter', async () => {
    const user = userEvent.setup()
    const handleSubmit = jest.fn()
    render(<ControlledSearch onSubmit={handleSubmit} />)

    await user.type(screen.getByRole('searchbox'), 'театр{Enter}')

    expect(handleSubmit).toHaveBeenCalledWith('театр')
  })

  it('submits the current value on the button click', async () => {
    const user = userEvent.setup()
    const handleSubmit = jest.fn()
    render(<Search {...searchProps} onSubmit={handleSubmit} />)

    await user.type(screen.getByRole('searchbox'), 'театр')
    await user.click(screen.getByRole('button', { name: 'Знайти' }))

    expect(handleSubmit).toHaveBeenCalledWith('театр')
  })
})
