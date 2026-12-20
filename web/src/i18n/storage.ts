import type { PreferredLocale } from '@/types'

export const LOCALE_STORAGE_KEY = 'locale'
export const DEFAULT_LOCALE: PreferredLocale = 'uk'

// Used only when localStorage is blocked, so a language chosen in this session still sticks
let sessionLocale: PreferredLocale | null = null

export function normalizeLocale(value: string | null | undefined): PreferredLocale {
  return value === 'en' ? 'en' : DEFAULT_LOCALE
}

export function readStoredLocale(): PreferredLocale {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY)
    if (stored !== null) return normalizeLocale(stored)
  } catch {
    // fall through to the in-memory value
  }
  return sessionLocale ?? DEFAULT_LOCALE
}

export function storeLocale(locale: PreferredLocale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale)
    sessionLocale = null
  } catch {
    sessionLocale = locale
  }
}
