import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Tooltip } from '@/components'

function setup() {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
  const utils = render(
    <Tooltip content="Додати в обране">
      <button type="button">Обране</button>
    </Tooltip>,
  )
  const trigger = screen.getByRole('button', { name: 'Обране' })

  return { user, trigger, ...utils }
}

describe('Tooltip', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('shows on hover only after 300 ms', async () => {
    const { user, trigger } = setup()

    await user.hover(trigger)
    act(() => {
      jest.advanceTimersByTime(299)
    })
    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(trigger).not.toHaveAttribute('aria-describedby')

    act(() => {
      jest.advanceTimersByTime(1)
    })
    const tooltip = screen.getByRole('tooltip')
    expect(tooltip).toHaveTextContent('Додати в обране')
    expect(trigger).toHaveAttribute('aria-describedby', tooltip.id)
  })

  it('does not show when the pointer leaves before the delay', async () => {
    const { user, trigger } = setup()

    await user.hover(trigger)
    await user.unhover(trigger)
    act(() => {
      jest.advanceTimersByTime(500)
    })

    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('hides on pointer leave', async () => {
    const { user, trigger } = setup()

    await user.hover(trigger)
    act(() => {
      jest.advanceTimersByTime(300)
    })
    expect(screen.getByRole('tooltip')).toBeInTheDocument()

    await user.unhover(trigger)
    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(trigger).not.toHaveAttribute('aria-describedby')
  })

  it('shows immediately on keyboard focus and hides on blur', async () => {
    const { user, trigger } = setup()

    await user.tab()
    expect(trigger).toHaveFocus()
    expect(screen.getByRole('tooltip')).toHaveTextContent('Додати в обране')
    expect(trigger).toHaveAttribute('aria-describedby', screen.getByRole('tooltip').id)

    await user.tab()
    expect(trigger).not.toHaveFocus()
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('hides on Escape', async () => {
    const { user } = setup()

    await user.tab()
    expect(screen.getByRole('tooltip')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('keeps an existing aria-describedby on the trigger', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
    render(
      <Tooltip content="Підказка">
        <button type="button" aria-describedby="hint">
          Обране
        </button>
      </Tooltip>,
    )
    const trigger = screen.getByRole('button', { name: 'Обране' })

    expect(trigger).toHaveAttribute('aria-describedby', 'hint')
    await user.tab()
    expect(trigger).toHaveAttribute('aria-describedby', `hint ${screen.getByRole('tooltip').id}`)
  })

  it('applies the Figma body styles and placement', async () => {
    const { user } = setup()

    await user.tab()
    const tooltip = screen.getByRole('tooltip')
    expect(tooltip).toHaveClass('absolute', 'bottom-full', 'left-1/2', '-translate-x-1/2')
    expect(tooltip).toHaveClass('duration-150', 'motion-reduce:transition-none')
    expect(screen.getByText('Додати в обране')).toHaveClass(
      'typo-body-s',
      'rounded-sm',
      'bg-bg-inverse',
      'px-3',
      'py-2',
      'text-text-inverse',
    )
  })

  it('clears the pending show timer on unmount', async () => {
    const clearTimeoutSpy = jest.spyOn(globalThis, 'clearTimeout')
    const { user, trigger, unmount } = setup()

    await user.hover(trigger)
    expect(jest.getTimerCount()).toBeGreaterThan(0)
    unmount()

    expect(clearTimeoutSpy).toHaveBeenCalled()
    expect(jest.getTimerCount()).toBe(0)
    clearTimeoutSpy.mockRestore()
  })
  it('stays open while the pointer moves from the trigger onto the tooltip', async () => {
    const { user, trigger } = setup()

    await user.hover(trigger)
    act(() => {
      jest.advanceTimersByTime(300)
    })
    const tooltip = screen.getByRole('tooltip')
    expect(tooltip).not.toHaveClass('pointer-events-none')
    expect(tooltip).toHaveClass('pb-1')
    expect(tooltip).not.toHaveClass('mb-1')

    await user.hover(screen.getByText('Додати в обране'))
    act(() => {
      jest.advanceTimersByTime(500)
    })
    expect(screen.getByRole('tooltip')).toBeInTheDocument()

    await user.unhover(tooltip)
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('ignores the pointer while closed', () => {
    setup()

    const tooltip = document.querySelector('[role="tooltip"]')
    expect(tooltip).toHaveClass('pointer-events-none', 'invisible')
  })

  it('consumes Escape while open so enclosing handlers do not see it', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
    const handleParentKeyDown = jest.fn()
    const handleDocumentKeyDown = jest.fn()
    const onDocumentKeyDown = (event: KeyboardEvent) => handleDocumentKeyDown(event.key)
    document.addEventListener('keydown', onDocumentKeyDown)
    render(
      <div onKeyDown={(event) => handleParentKeyDown(event.key)}>
        <Tooltip content="Підказка">
          <button type="button">Обране</button>
        </Tooltip>
      </div>,
    )

    await user.tab()
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(handleParentKeyDown).not.toHaveBeenCalledWith('Escape')
    expect(handleDocumentKeyDown).not.toHaveBeenCalledWith('Escape')

    // Closed tooltip: Escape propagates normally.
    await user.keyboard('{Escape}')
    expect(handleParentKeyDown).toHaveBeenCalledWith('Escape')
    expect(handleDocumentKeyDown).toHaveBeenCalledWith('Escape')
    document.removeEventListener('keydown', onDocumentKeyDown)
  })

  it('applies className to the wrapper span', () => {
    render(
      <Tooltip content="Підказка" className="flex w-full">
        <button type="button">Обране</button>
      </Tooltip>,
    )

    const wrapper = screen.getByRole('button', { name: 'Обране' }).parentElement
    expect(wrapper).toHaveClass('relative', 'flex', 'w-full')
    expect(wrapper).not.toHaveClass('inline-flex')
  })

  it('wraps the trigger in a relative inline-flex span by default', () => {
    render(
      <Tooltip content="Підказка">
        <button type="button">Обране</button>
      </Tooltip>,
    )

    const wrapper = screen.getByRole('button', { name: 'Обране' }).parentElement
    expect(wrapper?.tagName).toBe('SPAN')
    expect(wrapper).toHaveClass('relative', 'inline-flex')
  })
})
