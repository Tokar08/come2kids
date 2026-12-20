import { useCallback, useEffect, useRef, useState } from 'react'

export interface AsyncData<T> {
  /** Last successful result; kept while a newer request is loading so lists do not flash. */
  data: T | undefined
  error: unknown
  isLoading: boolean
  /** Fetches again with the same inputs (e.g. after a moderation decision). */
  reload: () => void
}

interface Settled<T> {
  key: string
  data?: T
  error?: unknown
}

/**
 * Runs `load` on mount and whenever `deps` change. A response that arrives after a newer
 * request started is ignored, so fast filter switching never shows stale rows.
 * `deps` must be JSON-serialisable (filters, page numbers, ids).
 */
export function useAsyncData<T>(load: () => Promise<T>, deps: readonly unknown[]): AsyncData<T> {
  const [nonce, setNonce] = useState(0)
  const [settled, setSettled] = useState<Settled<T>>({ key: '' })
  const [lastData, setLastData] = useState<T>()
  const loadRef = useRef(load)
  const key = JSON.stringify([...deps, nonce])

  useEffect(() => {
    loadRef.current = load
  })

  useEffect(() => {
    let isCurrent = true
    loadRef.current().then(
      (data) => {
        if (!isCurrent) return
        setSettled({ key, data })
        setLastData(data)
      },
      (error: unknown) => {
        if (isCurrent) setSettled({ key, error })
      },
    )
    return () => {
      isCurrent = false
    }
  }, [key])

  const reload = useCallback(() => setNonce((value) => value + 1), [])
  const isLoading = settled.key !== key

  return {
    data: isLoading ? lastData : (settled.data ?? lastData),
    error: isLoading ? undefined : settled.error,
    isLoading,
    reload,
  }
}
