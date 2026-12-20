import { useCallback, useEffect, useMemo, useState } from 'react'
import { Building, Calendar, FileText, Flag, MessageCircle, Pencil } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { CabinetLayout } from '@/layouts/cabinet-layout'
import { moderationService } from '@/services'

import { ModerationCountsContext } from './moderation-counts'
import type { ModerationCounts } from './moderation-counts'

async function loadCounts(): Promise<ModerationCounts> {
  // pageSize=1: only pagination.totalCount is needed for the sidebar counters.
  const one = { pageSize: 1 }
  const [organizations, events, revisions, appeals] = await Promise.allSettled([
    moderationService.organizations({ ...one, status: 'pending_approval' }),
    moderationService.events({ ...one, status: 'under_review' }),
    moderationService.revisions({ ...one, status: 'under_review' }),
    moderationService.appeals({ ...one, status: 'open' }),
  ])
  const total = (result: PromiseSettledResult<{ pagination: { totalCount: number } }>) =>
    result.status === 'fulfilled' ? result.value.pagination.totalCount : undefined

  return {
    organizations: total(organizations),
    events: total(events),
    revisions: total(revisions),
    appeals: total(appeals),
  }
}

/** Moderator cabinet (S5.*): sidebar with queue counters around the nested moderation route. */
export function ModerationLayout() {
  const { t } = useTranslation('moderation')
  const [counts, setCounts] = useState<ModerationCounts>({})

  const refreshCounts = useCallback(() => {
    void loadCounts().then(setCounts)
  }, [])

  useEffect(() => {
    refreshCounts()
  }, [refreshCounts])

  const items = [
    {
      to: '/moderation/organizations',
      label: t('nav.organizations'),
      icon: Building,
      count: counts.organizations,
    },
    { to: '/moderation/events', label: t('nav.events'), icon: Calendar, count: counts.events },
    {
      to: '/moderation/revisions',
      label: t('nav.revisions'),
      icon: Pencil,
      count: counts.revisions,
    },
    { to: '/moderation/appeals', label: t('nav.appeals'), icon: Flag, count: counts.appeals },
    { to: '/moderation/questions', label: t('nav.questions'), icon: MessageCircle },
    { to: '/moderation/logs', label: t('nav.logs'), icon: FileText },
  ]

  const contextValue = useMemo(() => ({ counts, refreshCounts }), [counts, refreshCounts])

  return (
    <ModerationCountsContext.Provider value={contextValue}>
      <CabinetLayout
        eyebrow={t('panel.eyebrow')}
        title={t('panel.title')}
        navLabel={t('panel.navLabel')}
        items={items}
      />
    </ModerationCountsContext.Provider>
  )
}
