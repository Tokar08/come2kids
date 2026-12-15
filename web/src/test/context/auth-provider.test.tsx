import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { AuthProvider, useAuth } from '@/context'
import { getMe, login as loginRequest } from '@/services'
import type { AuthUser } from '@/types'

jest.mock('@/services', () => ({
  login: jest.fn(),
  getMe: jest.fn(),
}))

const mockUser: AuthUser = {
  id: 1,
  email: 'user@example.com',
  platform_role: 'user',
}

function AuthConsumer() {
  const { user, isLoading, login, logout } = useAuth()

  if (isLoading) return <div>loading</div>

  return (
    <div>
      <div data-testid="user-email">{user ? user.email : 'guest'}</div>
      <button
        type="button"
        onClick={() => void login({ email: 'user@example.com', password: 'secret' })}
      >
        login
      </button>
      <button type="button" onClick={logout}>
        logout
      </button>
    </div>
  )
}

describe('AuthProvider', () => {
  beforeEach(() => {
    localStorage.clear()
    jest.mocked(loginRequest).mockReset()
    jest.mocked(getMe).mockReset()
  })

  it('starts as guest without calling getMe when no token is stored', () => {
    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    )

    expect(screen.getByTestId('user-email')).toHaveTextContent('guest')
    expect(jest.mocked(getMe)).not.toHaveBeenCalled()
  })

  it('restores the user session when a valid token is stored', async () => {
    localStorage.setItem('access_token', 'valid-token')
    jest.mocked(getMe).mockResolvedValue(mockUser)

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    )

    expect(screen.getByText('loading')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByTestId('user-email')).toHaveTextContent('user@example.com')
    })
    expect(jest.mocked(getMe)).toHaveBeenCalledWith({ skipAuthRedirect: true })
  })

  it('clears the stored token and falls back to guest if getMe fails', async () => {
    localStorage.setItem('access_token', 'expired-token')
    jest.mocked(getMe).mockRejectedValue(new Error('Unauthorized'))

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    )

    await waitFor(() => {
      expect(screen.getByTestId('user-email')).toHaveTextContent('guest')
    })
    expect(localStorage.getItem('access_token')).toBeNull()
  })

  it('saves token and loads profile on login, then clears both on logout', async () => {
    jest.mocked(loginRequest).mockResolvedValue({
      access_token: 'fresh-token',
      token_type: 'Bearer',
      expires_in: 900,
    })
    jest.mocked(getMe).mockResolvedValue(mockUser)

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'login' }))

    await waitFor(() => {
      expect(screen.getByTestId('user-email')).toHaveTextContent('user@example.com')
    })
    expect(localStorage.getItem('access_token')).toBe('fresh-token')

    fireEvent.click(screen.getByRole('button', { name: 'logout' }))

    expect(screen.getByTestId('user-email')).toHaveTextContent('guest')
    expect(localStorage.getItem('access_token')).toBeNull()
  })
})
