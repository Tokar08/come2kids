export type PlatformRole = 'user' | 'moderator' | 'organizer'
export type PreferredLocale = 'uk' | 'en'
export type OrgRole = 'owner' | 'manager'

export interface AuthUser {
  id: number
  email: string
  platform_role: PlatformRole
  organization_role?: OrgRole | null
  first_name?: string
  last_name?: string
  preferred_locale?: PreferredLocale
}

export interface LoginPayload {
  email: string
  password: string
}

export interface LoginResponse {
  access_token: string
  token_type: string
  expires_in: number
}

export interface RegisterPayload {
  email: string
  password: string
  password_confirmation: string
  first_name: string
  last_name: string
  preferred_locale?: PreferredLocale
}

export interface RegisterResponse {
  message: string
  user: {
    id: number
    email: string
    first_name?: string
    last_name?: string
    preferred_locale?: PreferredLocale
  }
}

export interface MessageResponse {
  message: string
}
