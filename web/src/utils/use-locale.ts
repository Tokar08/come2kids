import { useCallback, useEffect, useState } from 'react'
import type { PreferredLocale } from '@/types'

const LOCALE_STORAGE_KEY = 'locale'
const DEFAULT_LOCALE: PreferredLocale = 'uk'

function readStoredLocale(): PreferredLocale {
  try {
    return localStorage.getItem(LOCALE_STORAGE_KEY) === 'en' ? 'en' : DEFAULT_LOCALE
  } catch {
    return DEFAULT_LOCALE
  }
}

function storeLocale(locale: PreferredLocale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
    return
  }
}

export function useLocale() {
  const [locale, setLocaleState] = useState<PreferredLocale>(readStoredLocale)

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  const setLocale = useCallback((next: PreferredLocale) => {
    storeLocale(next)
    setLocaleState(next)
  }, [])

  return { locale, setLocale }
}
