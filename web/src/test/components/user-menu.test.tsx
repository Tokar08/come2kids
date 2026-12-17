import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { UserMenu } from '@/components'
import { useAuth } from '@/context'
import type { AuthUser } from '@/types'

jest.mock('@/context', () => ({
  useAuth: jest.fn(),
}))

const logout = jest.fn()

const user: AuthUser = {
  id: 1,
  email: 'olena@example.com',
  platform_role: 'user',
  first_name: 'Олена',
  last_name: 'Шевченко',
}

function mockAuth(nextUser: AuthUser | null) {
  jest.mocked(useAuth).mockReturnValue({
    user: nextUser,
    isLoading: false,
    sessionError: null,
    login: jest.fn(),
    logout,
    retrySession: jest.fn(),
  })
}

function renderMenu() {
  return render(
    <MemoryRouter initialEntries={['/profile']}>
      <Routes>
        <Route path="/" element={<div>Головна сторінка</div>} />
        <Route path="*" element={<UserMenu />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('UserMenu', () => {
  beforeEach(() => {
    localStorage.clear()
    mockAuth(user)
  })

  it('renders the chip with initials, name and collapsed state', () => {
    renderMenu()

    const chip = screen.getByRole('button', { name: /Олена/ })

    expect(screen.getByText('ОШ')).toBeInTheDocument()
    expect(chip).toHaveAttribute('aria-expanded', 'false')
    expect(chip).toHaveAttribute('aria-haspopup', 'menu')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('opens the menu with profile, tickets and logout items', () => {
    renderMenu()

    fireEvent.click(screen.getByRole('button', { name: /Олена/ }))

    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Профіль' })).toHaveAttribute('href', '/profile')
    expect(screen.getByRole('menuitem', { name: 'Мої квитки' })).toHaveAttribute('href', '/tickets')
    expect(screen.getByRole('menuitem', { name: 'Вийти' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Олена/ })).toHaveAttribute('aria-expanded', 'true')
  })

  it('closes on Escape and returns focus to the chip', () => {
    renderMenu()
    const chip = screen.getByRole('button', { name: /Олена/ })
    fireEvent.click(chip)

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(chip).toHaveFocus()
    expect(chip).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes on outside click', () => {
    renderMenu()
    fireEvent.click(screen.getByRole('button', { name: /Олена/ }))

    fireEvent.mouseDown(document.body)

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('calls logout and navigates home on Вийти', () => {
    renderMenu()
    fireEvent.click(screen.getByRole('button', { name: /Олена/ }))

    fireEvent.click(screen.getByRole('menuitem', { name: 'Вийти' }))

    expect(logout).toHaveBeenCalled()
    expect(screen.getByText('Головна сторінка')).toBeInTheDocument()
  })

  it('falls back to the email initial when names are missing', () => {
    mockAuth({ id: 2, email: 'ivan@example.com', platform_role: 'user' })
    renderMenu()

    expect(screen.getByText('I')).toBeInTheDocument()
    expect(screen.getByText('ivan@example.com')).toBeInTheDocument()
  })
})
