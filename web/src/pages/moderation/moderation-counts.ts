import { createContext, useContext } from 'react'

export interface ModerationCounts {
  organizations?: number
  events?: number
  revisions?: number
  appeals?: number
}

export interface ModerationCountsContextValue {
  counts: ModerationCounts
  /** Re-reads the queue sizes after a decision changed one of them. */
  refreshCounts: () => void
}

export const ModerationCountsContext = createContext<ModerationCountsContextValue>({
  counts: {},
  refreshCounts: () => {},
})

export function useModerationCounts() {
  return useContext(ModerationCountsContext)
}
