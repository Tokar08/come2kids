import { useEffect } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'

import { ToastProvider, useToast } from '@/components'
import type { ToastContextValue } from '@/components'

function Capture({ onReady }: { onReady: (api: ToastContextValue) => void }) {
  const api = useToast()
  useEffect(() => {
    onReady(api)
  }, [api, onReady])
  return null
}

function setup(limit?: number) {
  let api: ToastContextValue | undefined
  render(
    <ToastProvider closeLabel="Закрити" limit={limit}>
      <Capture onReady={(value) => (api = value)} />
    </ToastProvider>,
  )
  if (!api) throw new Error('toast api not captured')
  const ready = api
  const show = (options: Parameters<ToastContextValue['toast']>[0]) => {
    let id = ''
    act(() => {
      id = ready.toast(options)
    })
    return id
  }
  return { api: ready, show }
}

const advance = (ms: number) => act(() => jest.advanceTimersByTime(ms))

describe('ToastProvider + useToast', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => {
    act(() => jest.runOnlyPendingTimers())
    jest.useRealTimers()
  })

  it('renders an always-present, non-blocking viewport top-right without nested live regions', () => {
    const { container } = render(
      <ToastProvider closeLabel="Закрити">
        <p>app</p>
      </ToastProvider>,
    )
    const viewport = container.querySelector('[data-toast-viewport]')
    expect(viewport).toBeInTheDocument()
    expect(viewport).not.toHaveAttribute('aria-live')
    expect(viewport).not.toHaveAttribute('role')
    expect(viewport).toHaveClass(
      'pointer-events-none',
      'fixed',
      'top-6',
      'right-6',
      'z-60',
      'flex',
      'flex-col',
      'gap-3',
    )
  })

  it('shows a toast with the right role, returns its id and dismiss(id) removes it', () => {
    const { api, show } = setup()

    const successId = show({ tone: 'success', message: 'Авторизація успішна' })
    const errorId = show({ tone: 'error', message: 'Помилка' })

    expect(successId).toEqual(expect.any(String))
    expect(errorId).not.toBe(successId)

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('Авторизація успішна')
    expect(status).toHaveAttribute('aria-atomic', 'true')
    expect(status.parentElement).toHaveAttribute('data-toast-viewport')
    expect(document.querySelector('[aria-live]')).not.toBeInTheDocument()

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Помилка')
    expect(alert).toHaveAttribute('aria-atomic', 'true')

    act(() => api.dismiss(successId))
    expect(screen.queryByText('Авторизація успішна')).not.toBeInTheDocument()
    expect(screen.getByText('Помилка')).toBeInTheDocument()

    act(() => api.dismiss('unknown'))
    expect(screen.getByText('Помилка')).toBeInTheDocument()
  })

  it('auto-dismisses after 3000 ms by default', () => {
    const { show } = setup()
    show({ tone: 'info', message: 'Інфо' })

    advance(2999)
    expect(screen.getByText('Інфо')).toBeInTheDocument()
    advance(1)
    expect(screen.queryByText('Інфо')).not.toBeInTheDocument()
  })

  it('honours a custom duration and keeps Infinity toasts', () => {
    const { show } = setup()
    show({ tone: 'info', message: 'Коротко', duration: 1000 })
    show({ tone: 'info', message: 'Назавжди', duration: Infinity })

    advance(999)
    expect(screen.getByText('Коротко')).toBeInTheDocument()
    advance(1)
    expect(screen.queryByText('Коротко')).not.toBeInTheDocument()

    advance(60_000)
    expect(screen.getByText('Назавжди')).toBeInTheDocument()
  })

  it('pauses on hover and resumes with the remaining time', () => {
    const { show } = setup()
    show({ tone: 'success', message: 'Ховер' })
    const toast = screen.getByRole('status')

    advance(1000)
    fireEvent.mouseEnter(toast)
    advance(10_000)
    expect(screen.getByText('Ховер')).toBeInTheDocument()

    fireEvent.mouseLeave(toast)
    advance(1999)
    expect(screen.getByText('Ховер')).toBeInTheDocument()
    advance(1)
    expect(screen.queryByText('Ховер')).not.toBeInTheDocument()
  })

  it('pauses while focus is within the toast', () => {
    const { show } = setup()
    show({ tone: 'info', message: 'Фокус' })
    const close = screen.getByRole('button', { name: 'Закрити' })

    advance(500)
    act(() => close.focus())
    advance(10_000)
    expect(screen.getByText('Фокус')).toBeInTheDocument()

    act(() => close.blur())
    advance(2499)
    expect(screen.getByText('Фокус')).toBeInTheDocument()
    advance(1)
    expect(screen.queryByText('Фокус')).not.toBeInTheDocument()
  })

  it('dismisses from the close button (accessible name = closeLabel)', () => {
    const { show } = setup()
    show({ tone: 'info', message: 'Закрий мене', duration: Infinity })

    fireEvent.click(screen.getByRole('button', { name: 'Закрити' }))
    expect(screen.queryByText('Закрий мене')).not.toBeInTheDocument()
  })

  it('dismisses on Escape while focus is inside the toast', () => {
    const { show } = setup()
    show({ tone: 'error', message: 'Ескейп', duration: Infinity })
    const close = screen.getByRole('button', { name: 'Закрити' })

    act(() => close.focus())
    fireEvent.keyDown(close, { key: 'Escape' })
    expect(screen.queryByText('Ескейп')).not.toBeInTheDocument()
  })

  it('stacks newest on top and drops the oldest beyond the limit (default 3)', () => {
    const { show } = setup()
    show({ tone: 'info', message: 'Перший', duration: Infinity })
    show({ tone: 'info', message: 'Другий', duration: Infinity })
    show({ tone: 'info', message: 'Третій', duration: Infinity })

    expect(screen.getAllByRole('status').map((el) => el.textContent)).toEqual([
      'Третій',
      'Другий',
      'Перший',
    ])

    show({ tone: 'info', message: 'Четвертий', duration: Infinity })
    expect(screen.getAllByRole('status').map((el) => el.textContent)).toEqual([
      'Четвертий',
      'Третій',
      'Другий',
    ])
  })

  it('respects a custom limit', () => {
    const { show } = setup(1)
    show({ tone: 'info', message: 'A', duration: Infinity })
    show({ tone: 'info', message: 'B', duration: Infinity })

    expect(screen.getAllByRole('status').map((el) => el.textContent)).toEqual(['B'])
  })

  it('clears pending timers on unmount', () => {
    let api: ToastContextValue | undefined
    const { unmount } = render(
      <ToastProvider closeLabel="Закрити">
        <Capture onReady={(value) => (api = value)} />
      </ToastProvider>,
    )
    act(() => {
      api?.toast({ tone: 'info', message: 'x' })
    })
    expect(jest.getTimerCount()).toBe(1)

    unmount()
    expect(jest.getTimerCount()).toBe(0)
  })
})
