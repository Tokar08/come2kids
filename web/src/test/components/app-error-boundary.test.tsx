import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppErrorBoundary } from '@/components'
import '@/i18n'

function ProblemChild({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Render crash')
  }
  return <div>Safe content</div>
}

describe('AppErrorBoundary', () => {
  let consoleErrorSpy: jest.SpyInstance

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    consoleErrorSpy.mockRestore()
  })

  it('renders children when no error occurs', () => {
    render(
      <AppErrorBoundary>
        <ProblemChild shouldThrow={false} />
      </AppErrorBoundary>,
    )

    expect(screen.getByText('Safe content')).toBeInTheDocument()
  })

  it('renders EmptyState fallback and calls onError when a child throws', () => {
    const onError = jest.fn()

    render(
      <AppErrorBoundary onError={onError}>
        <ProblemChild shouldThrow />
      </AppErrorBoundary>,
    )

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Щось пішло не так' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Спробувати ще раз' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'На головну' })).toBeInTheDocument()
    expect(onError).toHaveBeenCalledTimes(1)
    expect(onError.mock.calls[0][0]).toBeInstanceOf(Error)
    expect(onError.mock.calls[0][0].message).toBe('Render crash')
  })

  it('resets the error state and retries rendering when clicking retry', async () => {
    const user = userEvent.setup()
    const onReset = jest.fn()
    let shouldThrow = true

    function FlakyChild() {
      if (shouldThrow) {
        throw new Error('Temporary error')
      }
      return <div>Recovered view</div>
    }

    render(
      <AppErrorBoundary onReset={onReset}>
        <FlakyChild />
      </AppErrorBoundary>,
    )

    expect(screen.getByRole('alert')).toBeInTheDocument()

    shouldThrow = false
    await user.click(screen.getByRole('button', { name: 'Спробувати ще раз' }))

    expect(onReset).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Recovered view')).toBeInTheDocument()
  })

  it('invokes onGoHome when clicking the go home button', async () => {
    const user = userEvent.setup()
    const onGoHome = jest.fn()

    render(
      <AppErrorBoundary onGoHome={onGoHome}>
        <ProblemChild shouldThrow />
      </AppErrorBoundary>,
    )

    await user.click(screen.getByRole('button', { name: 'На головну' }))

    expect(onGoHome).toHaveBeenCalledTimes(1)
  })

  it('supports a custom render-prop fallback', () => {
    render(
      <AppErrorBoundary fallback={({ error }) => <div role="alert">Custom: {error.message}</div>}>
        <ProblemChild shouldThrow />
      </AppErrorBoundary>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Custom: Render crash')
  })
})
