import { createContext, useContext } from 'react'
import type { AuthUser, LoginPayload } from '@/types'

export interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  sessionError: string | null
  login: (payload: LoginPayload) => Promise<AuthUser>
  logout: () => void
  retrySession: () => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
