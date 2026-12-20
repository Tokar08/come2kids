import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Toast } from '@/components'
import type { ToastTone } from '@/components'

const CASES: { tone: ToastTone; role: 'status' | 'alert'; border: string; icon: string }[] = [
  { tone: 'success', role: 'status', border: 'border-border-accent', icon: 'text-icon-accent' },
  { tone: 'error', role: 'alert', border: 'border-border-danger', icon: 'text-text-danger' },
  { tone: 'info', role: 'status', border: 'border-border-brand', icon: 'text-icon-brand' },
]

describe('Toast', () => {
  it.each(CASES)('renders $tone tone with Figma classes', ({ tone, role, border, icon }) => {
    render(
      <Toast tone={tone} message="Авторизація успішна" closeLabel="Закрити" onClose={() => {}} />,
    )

    const toast = screen.getByRole(role)
    expect(toast).toHaveClass(
      'pointer-events-auto',
      'flex',
      'h-14',
      'w-90',
      'items-center',
      'gap-3',
      'rounded-full',
      'border-3',
      'bg-bg-page',
      'pl-6',
      'pr-4',
      'shadow-elevation-2',
      border,
    )
    expect(toast).toHaveClass(
      'duration-250',
      'ease-out',
      'starting:-translate-y-4',
      'starting:opacity-0',
      'motion-reduce:transition-none',
    )

    const message = screen.getByText('Авторизація успішна')
    expect(message).toHaveClass('typo-button-l', 'text-text-primary', 'flex-1', 'text-center')

    const [statusIcon, closeIcon] = Array.from(toast.querySelectorAll('svg'))
    expect(statusIcon.parentElement).toHaveClass(icon)
    expect(statusIcon).toHaveClass('size-5.5')
    expect(statusIcon).toHaveAttribute('stroke-width', '2')
    expect(statusIcon).toHaveAttribute('aria-hidden', 'true')
    // icon comes after the message
    expect(message.compareDocumentPosition(statusIcon) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )

    const close = screen.getByRole('button', { name: 'Закрити' })
    expect(close).toHaveClass('text-icon-muted')
    expect(closeIcon).toHaveClass('size-4.5')
  })

  it('uses the lucide glyph for each tone', () => {
    const { rerender, container } = render(
      <Toast tone="success" message="m" closeLabel="Закрити" onClose={() => {}} />,
    )
    expect(container.querySelector('path[d="M20 6 9 17l-5-5"]')).toBeInTheDocument()

    rerender(<Toast tone="error" message="m" closeLabel="Закрити" onClose={() => {}} />)
    expect(container.querySelector('path[d="m15 9-6 6"]')).toBeInTheDocument()

    rerender(<Toast tone="info" message="m" closeLabel="Закрити" onClose={() => {}} />)
    expect(container.querySelector('path[d="M12 16v-4"]')).toBeInTheDocument()
  })

  it('calls onClose from the close button', async () => {
    const user = userEvent.setup()
    const onClose = jest.fn()
    render(<Toast tone="info" message="m" closeLabel="Закрити" onClose={onClose} />)

    await user.click(screen.getByRole('button', { name: 'Закрити' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
