import { useEffect, useRef } from 'react'

export const DEFAULT_DOCUMENT_TITLE = 'Come2Kids'

export interface UseDocumentTitleOptions {
  /** Appends ` — ${suffix}` to non-empty titles. Pass `null` or `''` to omit the suffix. */
  suffix?: string | null
  /** Restores the previous `document.title` when the component unmounts. Defaults to `true`. */
  restoreOnUnmount?: boolean
}

export function formatDocumentTitle(
  title?: string | null,
  suffix: string | null = DEFAULT_DOCUMENT_TITLE,
): string {
  const trimmedTitle = title?.trim()
  const trimmedSuffix = suffix?.trim()

  if (!trimmedTitle) {
    return trimmedSuffix || DEFAULT_DOCUMENT_TITLE
  }

  if (!trimmedSuffix || trimmedTitle === trimmedSuffix) {
    return trimmedTitle
  }

  return `${trimmedTitle} — ${trimmedSuffix}`
}

export function useDocumentTitle(
  title?: string | null,
  options: UseDocumentTitleOptions = {},
): void {
  const { suffix = DEFAULT_DOCUMENT_TITLE, restoreOnUnmount = true } = options
  const initialTitleRef = useRef<string | null>(null)
  const restoreRef = useRef(restoreOnUnmount)

  useEffect(() => {
    restoreRef.current = restoreOnUnmount
  }, [restoreOnUnmount])

  useEffect(() => {
    initialTitleRef.current = document.title

    return () => {
      if (restoreRef.current && initialTitleRef.current !== null) {
        document.title = initialTitleRef.current
      }
    }
  }, [])

  useEffect(() => {
    document.title = formatDocumentTitle(title, suffix)
  }, [title, suffix])
}
