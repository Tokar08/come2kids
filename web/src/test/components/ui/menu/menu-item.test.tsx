import type { ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter } from 'react-router-dom'

import { Menu, MenuItem } from '@/components/ui'

function openMenu(children: ReactNode) {
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <Menu
        defaultOpen
        trigger={(props) => (
          <button type="button" {...props}>
            Open
          </button>
        )}
      >
        {children}
      </Menu>
    </MemoryRouter>,
  )
  return user
}

describe('MenuItem', () => {
  it('renders a button with the Figma base and default classes', () => {
    openMenu(<MenuItem icon={<svg data-icon="globe" />}>Language</MenuItem>)

    const item = screen.getByRole('menuitem', { name: 'Language' })
    expect(item.tagName).toBe('BUTTON')
    expect(item).toHaveAttribute('type', 'button')
    expect(item).toHaveAttribute('tabindex', '-1')
    expect(item).not.toHaveAttribute('aria-checked')
    expect(item).toHaveClass(
      'flex',
      'h-11',
      'w-full',
      'items-center',
      'gap-3',
      'rounded-sm',
      'px-4',
      'typo-body-m',
      'text-text-primary',
      'hover:bg-bg-subtle',
      'data-active:bg-bg-subtle',
    )

    const iconSlot = item.querySelector('[data-icon="globe"]')?.parentElement
    expect(iconSlot).toHaveAttribute('aria-hidden', 'true')
    expect(iconSlot).toHaveClass('size-5', 'text-icon-primary')
  })

  it('selected: menuitemradio, aria-checked, brand classes and trailing check', () => {
    openMenu([
      <MenuItem key="uk" selected icon={<svg data-icon="flag" />}>
        Українська
      </MenuItem>,
      <MenuItem key="en" selected={false}>
        English
      </MenuItem>,
    ])

    const selected = screen.getByRole('menuitemradio', { name: 'Українська' })
    expect(selected).toHaveAttribute('aria-checked', 'true')
    expect(selected).toHaveClass('bg-bg-accent-subtle', 'text-text-brand')
    expect(selected).not.toHaveClass('text-text-primary')
    expect(selected.querySelector('[data-icon="flag"]')?.parentElement).toHaveClass(
      'text-icon-brand',
    )

    const check = selected.querySelector(':scope > svg')
    expect(check).toHaveAttribute('aria-hidden', 'true')
    expect(check).toHaveClass('size-4.5', 'text-icon-brand')
    expect(check?.querySelector('path')).toHaveAttribute('d', 'M20 6 9 17l-5-5')
    expect(check).toHaveAttribute('stroke-width', '2')

    const unselected = screen.getByRole('menuitemradio', { name: 'English' })
    expect(unselected).toHaveAttribute('aria-checked', 'false')
    expect(unselected.querySelectorAll('svg')).toHaveLength(0)
  })

  it('danger: danger text and hover classes', () => {
    openMenu(<MenuItem danger>Log out</MenuItem>)

    const item = screen.getByRole('menuitem', { name: 'Log out' })
    expect(item).toHaveClass('text-text-danger', 'hover:bg-bg-subtle', 'data-active:bg-bg-subtle')
    expect(item).not.toHaveClass('text-text-primary')
  })

  it('disabled: aria-disabled, disabled colour, no onSelect, menu stays open', async () => {
    const onSelect = jest.fn()
    const onClick = jest.fn()
    const user = openMenu(
      <MenuItem disabled onSelect={onSelect} onClick={onClick}>
        Archive
      </MenuItem>,
    )

    const item = screen.getByRole('menuitem', { name: 'Archive' })
    expect(item).toHaveAttribute('aria-disabled', 'true')
    expect(item).toHaveClass('text-text-disabled', 'cursor-not-allowed')
    expect(item).not.toHaveClass('hover:bg-bg-subtle')

    await user.click(item)

    expect(onSelect).not.toHaveBeenCalled()
    expect(onClick).not.toHaveBeenCalled()
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('enabled: calls onSelect, then onClick, then closes the menu', async () => {
    const calls: string[] = []
    const user = openMenu(
      <MenuItem
        onSelect={() => calls.push('select')}
        onClick={() => {
          calls.push(screen.queryByRole('menu') ? 'click (menu open)' : 'click (menu closed)')
        }}
      >
        Archive
      </MenuItem>,
    )

    await user.click(screen.getByRole('menuitem', { name: 'Archive' }))

    expect(calls).toEqual(['select', 'click (menu open)'])
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('renders as a Link with href when as={Link}', () => {
    openMenu(
      <MenuItem as={Link} to="/profile" className="font-bold">
        Profile
      </MenuItem>,
    )

    const item = screen.getByRole('menuitem', { name: 'Profile' })
    expect(item.tagName).toBe('A')
    expect(item).toHaveAttribute('href', '/profile')
    expect(item).not.toHaveAttribute('type')
    expect(item).toHaveClass('font-bold')
  })

  it('renders outside a Menu without crashing and still calls onSelect', async () => {
    const user = userEvent.setup()
    const onSelect = jest.fn()
    render(<MenuItem onSelect={onSelect}>Standalone</MenuItem>)

    const item = screen.getByRole('menuitem', { name: 'Standalone' })
    expect(item).not.toHaveAttribute('tabindex')

    await user.click(item)
    expect(onSelect).toHaveBeenCalledTimes(1)
  })
})
