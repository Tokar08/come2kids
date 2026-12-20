import { useState } from 'react'
import type { ReactNode } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom'

import { Menu, MenuItem } from '@/components/ui'
import type { MenuProps } from '@/components/ui'

function renderMenu(props: Partial<MenuProps> = {}, items?: ReactNode) {
  const onEdit = jest.fn()
  const onDelete = jest.fn()
  const result = render(
    <>
      <Menu
        aria-label="Actions"
        trigger={(triggerProps) => (
          <button type="button" {...triggerProps}>
            Open
          </button>
        )}
        {...props}
      >
        {items ?? [
          <MenuItem key="edit" onSelect={onEdit}>
            Edit
          </MenuItem>,
          <MenuItem key="archive" disabled>
            Archive
          </MenuItem>,
          <MenuItem key="share">Share</MenuItem>,
          <MenuItem key="delete" danger onSelect={onDelete}>
            Delete
          </MenuItem>,
        ]}
      </Menu>
      <button type="button">Outside</button>
    </>,
  )
  return { ...result, onEdit, onDelete }
}

const trigger = () => screen.getByRole('button', { name: 'Open' })
const item = (name: string) => screen.getByRole('menuitem', { name })

describe('Menu', () => {
  it('opens on click, toggles aria-expanded and renders the Figma panel', async () => {
    const user = userEvent.setup()
    renderMenu()

    expect(trigger()).toHaveAttribute('aria-haspopup', 'menu')
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    await user.click(trigger())

    const menu = screen.getByRole('menu', { name: 'Actions' })
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
    expect(trigger()).toHaveAttribute('aria-controls', menu.id)
    expect(menu).toHaveClass(
      'absolute',
      'top-full',
      'mt-2',
      'z-50',
      'start-0',
      'flex',
      'flex-col',
      'gap-1',
      'p-2',
      'rounded-md',
      'border-2',
      'border-border-strong',
      'bg-bg-page',
      'shadow-elevation-2',
      'duration-150',
      'starting:opacity-0',
      'motion-reduce:transition-none',
    )
    expect(menu.parentElement).toHaveClass('relative', 'inline-block')
    // Pointer open focuses the panel, not an item.
    expect(menu).toHaveFocus()

    await user.click(trigger())
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('aligns to the end and labels the menu by the trigger by default', async () => {
    const user = userEvent.setup()
    render(
      <Menu
        align="end"
        className="min-w-48"
        trigger={(props) => (
          <button type="button" {...props}>
            Open
          </button>
        )}
      >
        <MenuItem>One</MenuItem>
      </Menu>,
    )

    await user.click(trigger())

    const menu = screen.getByRole('menu', { name: 'Open' })
    expect(menu).toHaveClass('end-0', 'min-w-48')
    expect(menu).not.toHaveClass('start-0')
  })

  it('moves focus with arrows, Home and End, wrapping and skipping disabled items', async () => {
    const user = userEvent.setup()
    renderMenu()

    trigger().focus()
    await user.keyboard('{ArrowDown}')
    expect(item('Edit')).toHaveFocus()
    expect(item('Edit')).toHaveAttribute('data-active')

    await user.keyboard('{ArrowDown}')
    expect(item('Share')).toHaveFocus()
    expect(item('Edit')).not.toHaveAttribute('data-active')

    await user.keyboard('{ArrowDown}')
    expect(item('Delete')).toHaveFocus()

    await user.keyboard('{ArrowDown}')
    expect(item('Edit')).toHaveFocus()

    await user.keyboard('{ArrowUp}')
    expect(item('Delete')).toHaveFocus()

    await user.keyboard('{Home}')
    expect(item('Edit')).toHaveFocus()

    await user.keyboard('{End}')
    expect(item('Delete')).toHaveFocus()

    await user.keyboard('{ArrowUp}{ArrowUp}')
    expect(item('Edit')).toHaveFocus()
    for (const element of screen.getAllByRole('menuitem')) {
      expect(element).toHaveAttribute('tabindex', '-1')
    }
  })

  it.each([
    ['Enter', '{Enter}'],
    ['Space', ' '],
  ])('%s on an item calls onSelect, closes and returns focus', async (_name, key) => {
    const user = userEvent.setup()
    const { onEdit } = renderMenu()

    trigger().focus()
    await user.keyboard('{ArrowDown}')
    await user.keyboard(key)

    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger()).toHaveFocus()
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
  })

  it('clicking an item selects it and closes', async () => {
    const user = userEvent.setup()
    const { onDelete } = renderMenu()

    await user.click(trigger())
    await user.click(item('Delete'))

    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('Escape closes and returns focus to the trigger', async () => {
    const user = userEvent.setup()
    renderMenu()

    trigger().focus()
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(item('Share')).toHaveFocus()

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger()).toHaveFocus()
  })

  it('Tab closes without trapping focus', async () => {
    const user = userEvent.setup()
    renderMenu()

    trigger().focus()
    await user.keyboard('{ArrowDown}')
    await user.tab()

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Outside' })).toHaveFocus()
  })

  it('mousedown outside closes without moving focus; clicks inside keep it open', async () => {
    const user = userEvent.setup()
    renderMenu()

    await user.click(trigger())
    const menu = screen.getByRole('menu')
    await user.click(menu)
    await user.click(item('Archive'))
    expect(screen.getByRole('menu')).toBeInTheDocument()

    // A bare mousedown (no focus change) closes; focus is not pulled to the trigger.
    fireEvent.mouseDown(document.body)

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger()).not.toHaveFocus()

    const outside = screen.getByRole('button', { name: 'Outside' })
    await user.click(trigger())
    await user.click(outside)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(outside).toHaveFocus()
  })

  it('ArrowDown on the trigger opens on the first item, ArrowUp on the last', async () => {
    const user = userEvent.setup()
    renderMenu()

    trigger().focus()
    await user.keyboard('{ArrowUp}')
    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(item('Delete')).toHaveFocus()

    await user.keyboard('{Escape}{ArrowDown}')
    expect(item('Edit')).toHaveFocus()
  })

  it('Enter on the trigger opens on the first item', async () => {
    const user = userEvent.setup()
    renderMenu()

    trigger().focus()
    await user.keyboard('{Enter}')

    expect(item('Edit')).toHaveFocus()
  })

  it('respects the controlled open prop', async () => {
    const user = userEvent.setup()
    const onOpenChange = jest.fn()
    const { rerender } = render(
      <Menu
        open={false}
        onOpenChange={onOpenChange}
        trigger={(props) => (
          <button type="button" {...props}>
            Open
          </button>
        )}
      >
        <MenuItem>One</MenuItem>
      </Menu>,
    )

    await user.click(trigger())
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    rerender(
      <Menu
        open
        onOpenChange={onOpenChange}
        trigger={(props) => (
          <button type="button" {...props}>
            Open
          </button>
        )}
      >
        <MenuItem>One</MenuItem>
      </Menu>,
    )
    expect(screen.getByRole('menu')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('menuitem', { name: 'One' }))
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('works controlled through state', async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <span>{open ? 'is open' : 'is closed'}</span>
          <Menu
            open={open}
            onOpenChange={setOpen}
            trigger={(props) => (
              <button type="button" {...props}>
                Open
              </button>
            )}
          >
            <MenuItem>One</MenuItem>
          </Menu>
        </>
      )
    }
    render(<Controlled />)

    await user.click(trigger())
    expect(screen.getByText('is open')).toBeInTheDocument()
    await user.click(screen.getByRole('menuitem', { name: 'One' }))
    expect(screen.getByText('is closed')).toBeInTheDocument()
  })

  it('starts open with defaultOpen when uncontrolled', async () => {
    const user = userEvent.setup()
    const onOpenChange = jest.fn()
    renderMenu({ defaultOpen: true, onOpenChange })

    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')

    await user.click(item('Share'))
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('MenuItem as a router Link navigates on Enter and on click, closing the menu', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/']}>
        <Menu
          trigger={(props) => (
            <button type="button" {...props}>
              Open
            </button>
          )}
        >
          <MenuItem as={Link} to="/profile">
            Profile
          </MenuItem>
          <MenuItem as={Link} to="/tickets">
            Tickets
          </MenuItem>
        </Menu>
        <Routes>
          <Route path="/" element={<p>Home page</p>} />
          <Route path="/profile" element={<p>Profile page</p>} />
          <Route path="/tickets" element={<p>Tickets page</p>} />
        </Routes>
      </MemoryRouter>,
    )

    trigger().focus()
    await user.keyboard('{ArrowDown}')
    expect(item('Profile')).toHaveAttribute('href', '/profile')
    await user.keyboard('{Enter}')

    expect(screen.getByText('Profile page')).toBeInTheDocument()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    await user.click(trigger())
    await user.click(item('Tickets'))

    expect(screen.getByText('Tickets page')).toBeInTheDocument()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('hovering an item focuses it so hover and keyboard share one active item', async () => {
    const user = userEvent.setup()
    renderMenu()

    await user.click(trigger())
    await user.hover(item('Share'))
    expect(item('Share')).toHaveFocus()
    expect(item('Share')).toHaveAttribute('data-active')

    await user.hover(item('Archive'))
    expect(item('Archive')).not.toHaveFocus()
    expect(screen.getByRole('menu')).toHaveFocus()
  })

  it('navigates in DOM order across fragments and role="none" groups', async () => {
    const user = userEvent.setup()
    const onLogout = jest.fn()
    render(
      <Menu
        trigger={(props) => (
          <button type="button" {...props}>
            Open
          </button>
        )}
      >
        <>
          <MenuItem>Profile</MenuItem>
          <MenuItem>Tickets</MenuItem>
        </>
        <div role="none">
          <MenuItem>Moderation</MenuItem>
          <MenuItem disabled>Reports</MenuItem>
        </div>
        <MenuItem danger onSelect={onLogout}>
          Log out
        </MenuItem>
      </Menu>,
    )

    trigger().focus()
    await user.keyboard('{ArrowDown}')
    expect(item('Profile')).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(item('Tickets')).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(item('Moderation')).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(item('Log out')).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(item('Profile')).toHaveFocus()
    await user.keyboard('{End}{Enter}')

    expect(onLogout).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger()).toHaveFocus()
  })

  it('keeps navigation order correct when an item is rendered conditionally', async () => {
    const user = userEvent.setup()
    function ConditionalMenu({ showAdmin }: { showAdmin: boolean }) {
      return (
        <Menu
          defaultOpen
          trigger={(props) => (
            <button type="button" {...props}>
              Open
            </button>
          )}
        >
          <MenuItem>First</MenuItem>
          {showAdmin && <MenuItem>Admin</MenuItem>}
          <MenuItem>Last</MenuItem>
        </Menu>
      )
    }
    const { rerender } = render(<ConditionalMenu showAdmin={false} />)

    screen.getByRole('menu').focus()
    await user.keyboard('{ArrowDown}')
    expect(item('First')).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(item('Last')).toHaveFocus()

    rerender(<ConditionalMenu showAdmin />)
    expect(item('Last')).toHaveFocus()

    await user.keyboard('{ArrowUp}')
    expect(item('Admin')).toHaveFocus()
    await user.keyboard('{ArrowUp}')
    expect(item('First')).toHaveFocus()
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(item('Last')).toHaveFocus()
  })

  it('arrows from the panel after a pointer open go to the first/last item', async () => {
    const user = userEvent.setup()
    renderMenu()

    await user.click(trigger())
    expect(screen.getByRole('menu')).toHaveFocus()
    await user.keyboard('{ArrowUp}')
    expect(item('Delete')).toHaveFocus()

    await user.keyboard('{Escape}')
    await user.click(trigger())
    await user.keyboard('{ArrowDown}')
    expect(item('Edit')).toHaveFocus()
  })

  it('ArrowUp after the pointer leaves an item goes to the last item', async () => {
    const user = userEvent.setup()
    renderMenu()

    await user.click(trigger())
    await user.hover(item('Share'))
    await user.unhover(item('Share'))
    expect(screen.getByRole('menu')).toHaveFocus()

    await user.keyboard('{ArrowUp}')
    expect(item('Delete')).toHaveFocus()
  })

  it('drops the focus target of an open request the controlled parent ignored', async () => {
    const user = userEvent.setup()
    const menu = (open: boolean) => (
      <Menu
        open={open}
        onOpenChange={() => {}}
        trigger={(props) => (
          <button type="button" {...props}>
            Open
          </button>
        )}
      >
        <MenuItem>One</MenuItem>
      </Menu>
    )
    const { rerender } = render(menu(false))

    trigger().focus()
    await user.keyboard('{ArrowDown}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    await new Promise((resolve) => setTimeout(resolve, 0))

    rerender(menu(true))

    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(trigger()).toHaveFocus()
  })

  it('Escape on the trigger closes an open menu and keeps focus on the trigger', async () => {
    const user = userEvent.setup()
    renderMenu()

    await user.click(trigger())
    trigger().focus()
    expect(screen.getByRole('menu')).toBeInTheDocument()

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger()).toHaveFocus()
  })

  it('closes when focus moves to an element outside trigger and panel', async () => {
    const user = userEvent.setup()
    renderMenu()

    trigger().focus()
    await user.keyboard('{ArrowDown}')
    expect(item('Edit')).toHaveFocus()

    const outside = screen.getByRole('button', { name: 'Outside' })
    act(() => outside.focus())

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(outside).toHaveFocus()
  })
})
