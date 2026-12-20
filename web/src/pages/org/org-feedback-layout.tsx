import { ArrowLeft, Building, Calendar, MessageCircle, Star, Users } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { Alert, Button, EmptyState, Skeleton } from '@/components'
import { useAsyncData } from '@/hooks/use-async-data'
import { CabinetLayout } from '@/layouts/cabinet-layout'
import { orgFeedbackService } from '@/services'

import { CurrentOrganizationContext } from './current-organization'

/**
 * Organization cabinet shell for S4.09 / S4.10. The organization comes from
 * `GET /organizations/my` (organization cabinet API); a user with several memberships
 * gets the first one until the cabinet has an organization switcher.
 */
export function OrgFeedbackLayout() {
  const { t } = useTranslation('moderation')
  const mine = useAsyncData(() => orgFeedbackService.myOrganizations(), [])
  const organization = mine.data?.data[0]?.organization ?? null

  const items = [
    { to: '/org/settings', label: t('org.nav.profile'), icon: Building },
    { to: '/org/events', label: t('org.nav.events'), icon: Calendar },
    { to: '/org/managers', label: t('org.nav.managers'), icon: Users },
    { to: '/org/questions', label: t('org.nav.questions'), icon: MessageCircle },
    { to: '/org/reviews', label: t('org.nav.reviews'), icon: Star },
  ]
  const footerItems = [{ to: '/account/profile', label: t('org.nav.back'), icon: ArrowLeft }]

  let content
  if (mine.isLoading && !mine.data) {
    content = <Skeleton className="h-40 w-full rounded-lg" />
  } else if (mine.error) {
    content = (
      <Alert tone="danger" title={t('common.loadFailed')}>
        <Button variant="ghost" size="m" className="-ml-4" onClick={mine.reload}>
          {t('common.retry')}
        </Button>
      </Alert>
    )
  } else if (!organization) {
    content = (
      <div className="flex justify-center rounded-lg border-2 border-border-subtle px-6 py-12">
        <EmptyState
          icon={<Building />}
          title={t('org.noOrganizationTitle')}
          description={t('org.noOrganizationText')}
        />
      </div>
    )
  } else {
    content = (
      <CurrentOrganizationContext.Provider value={organization}>
        <Outlet />
      </CurrentOrganizationContext.Provider>
    )
  }

  return (
    <CabinetLayout
      eyebrow={t('org.eyebrow')}
      title={organization?.name ?? '…'}
      navLabel={t('org.navLabel')}
      items={items}
      footerItems={footerItems}
    >
      {content}
    </CabinetLayout>
  )
}
