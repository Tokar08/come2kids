import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

import { useToast } from '@/components'

import { useModerationCounts } from './moderation-counts'
import { errorMessageOf } from './moderation-utils'

/**
 * Runs a moderation decision: on success shows the «Рішення збережено» toast (563:17832),
 * refreshes the sidebar counters and calls `onDone`. Errors are re-thrown so a reason modal
 * can show them; direct actions (approve) pass `toastErrors` to surface them as a toast.
 */
export function useDecision(onDone: () => void) {
  const { t } = useTranslation('moderation')
  const { toast } = useToast()
  const { refreshCounts } = useModerationCounts()

  return useCallback(
    async (action: () => Promise<unknown>, options: { toastErrors?: boolean } = {}) => {
      try {
        await action()
      } catch (error) {
        if (options.toastErrors) {
          toast({ tone: 'error', message: errorMessageOf(error, t('common.loadFailed')) })
          return
        }
        throw error
      }
      toast({ tone: 'success', message: t('common.decisionSaved') })
      refreshCounts()
      onDone()
    },
    [onDone, refreshCounts, t, toast],
  )
}
