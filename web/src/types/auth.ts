export type PlatformRole = 'user' | 'moderator'

export interface AuthUser {
  id: number
  email: string
  platform_role: PlatformRole
}
