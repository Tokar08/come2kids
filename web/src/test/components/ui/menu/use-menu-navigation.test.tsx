import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { useMenuNavigation } from '@/components/ui'

const OPTIONS = [
  { value: 'uk', label: 'Ukrainian' },
  { value: 'pl', label: 'Polish', disabled: true },
  { value: 'en', label: 'English' },
]

/** Minimal listbox select built only on the hook, with listbox/option roles. */
function TestListbox({
  loop,
  withInitialIndex = true,
}: {
  loop?: boolean
  withInitialIndex?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('en')
  const selectedIndex = OPTIONS.findIndex((option) => option.value === value)
  const { activeIndex, getTriggerProps, getListProps, getItemProps } = useMenuNavigation({
    open,
    onOpenChange: setOpen,
    loop,
    initialIndex: withInitialIndex ? selectedIndex : undefined,
  })

  return (
    <div>
      <button type="button" aria-haspopup="listbox" {...getTriggerProps()}>
        {OPTIONS[selectedIndex].label}
      </button>
      <span data-testid="active-index">{activeIndex}</span>
      {open && (
        <ul role="listbox" aria-label="Language" {...getListProps()}>
          {OPTIONS.map((option, index) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              {...getItemProps(index, {
                disabled: option.disabled,
                onSelect: () => setValue(option.value),
              })}
            >
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const trigger = () => screen.getByRole('button')
const option = (name: string) => screen.getByRole('option', { name })

describe('useMenuNavigation', () => {
  it('drives a listbox: opens on initialIndex, navigates, selects and closes', async () => {
    const user = userEvent.setup()
    render(<TestListbox />)

    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    trigger().focus()
    await user.keyboard('{ArrowDown}')

    const listbox = screen.getByRole('listbox', { name: 'Language' })
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
    expect(trigger()).toHaveAttribute('aria-controls', listbox.id)
    expect(option('English')).toHaveFocus()
    expect(screen.getByTestId('active-index')).toHaveTextContent('2')

    await user.keyboard('{ArrowDown}')
    expect(option('Ukrainian')).toHaveFocus()

    await user.keyboard('{ArrowDown}')
    expect(option('English')).toHaveFocus()
    expect(option('Polish')).toHaveAttribute('aria-disabled', 'true')

    await user.keyboard('{Home}{Enter}')

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(trigger()).toHaveTextContent('Ukrainian')
    expect(trigger()).toHaveFocus()
    expect(screen.getByTestId('active-index')).toHaveTextContent('-1')
  })

  it('does not wrap when loop is false', async () => {
    const user = userEvent.setup()
    render(<TestListbox loop={false} />)

    trigger().focus()
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(option('English')).toHaveFocus()

    await user.keyboard('{ArrowUp}{ArrowUp}')
    expect(option('Ukrainian')).toHaveFocus()
  })

  it('closes on Escape and on mousedown outside', async () => {
    const user = userEvent.setup()
    render(<TestListbox />)

    await user.click(trigger())
    expect(option('English')).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(trigger()).toHaveFocus()

    await user.click(trigger())
    await user.click(document.body)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('from the focused list (pointer open, pointer leave) arrows reach the edges with loop false', async () => {
    const user = userEvent.setup()
    render(<TestListbox loop={false} withInitialIndex={false} />)

    await user.click(trigger())
    expect(screen.getByRole('listbox')).toHaveFocus()
    await user.keyboard('{ArrowUp}')
    expect(option('English')).toHaveFocus()

    await user.keyboard('{Escape}')
    await user.click(trigger())
    await user.keyboard('{ArrowDown}')
    expect(option('Ukrainian')).toHaveFocus()

    await user.hover(option('Ukrainian'))
    await user.unhover(option('Ukrainian'))
    expect(screen.getByRole('listbox')).toHaveFocus()
    await user.keyboard('{ArrowUp}')
    expect(option('English')).toHaveFocus()
  })
})
