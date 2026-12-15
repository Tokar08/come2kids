import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getMe, login as loginRequest } from '@/services'
import type { AuthUser, LoginPayload } from '@/types'
import { AuthContext } from './auth-context'

const ACCESS_TOKEN_KEY = 'access_token'

function getStoredToken(): string | null {
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY)
  } catch {
    return null
  }
}

function setStoredToken(token: string): void {
  try {
    localStorage.setItem(ACCESS_TOKEN_KEY, token)
  } catch {
    // Ignore storage errors (e.g. private mode)
  }
}

function removeStoredToken(): void {
  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY)
  } catch {
    // Ignore storage errors
  }
}

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(getStoredToken()))

  useEffect(() => {
    if (!getStoredToken()) {
      return
    }

    let isCancelled = false

    void getMe({ skipAuthRedirect: true })
      .then((profile) => {
        if (!isCancelled) {
          setUser(profile)
        }
      })
      .catch(() => {
        removeStoredToken()
        if (!isCancelled) {
          setUser(null)
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      isCancelled = true
    }
  }, [])

  const login = useCallback(async (payload: LoginPayload): Promise<AuthUser> => {
    const { access_token } = await loginRequest(payload)
    setStoredToken(access_token)

    try {
      const profile = await getMe({ skipAuthRedirect: true })
      setUser(profile)
      return profile
    } catch (error) {
      removeStoredToken()
      setUser(null)
      throw error
    }
  }, [])

  const logout = useCallback(() => {
    removeStoredToken()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isLoading,
      login,
      logout,
    }),
    [user, isLoading, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
