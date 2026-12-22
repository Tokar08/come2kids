import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  Badge,
  Button,
  DetailRow,
  Drawer,
  ImagePlaceholder,
  QueueTable,
  Select,
  Tabs,
} from '@/components'
import type { BadgeTone, QueueColumn } from '@/components'
import { useAsyncData } from '@/hooks/use-async-data'
import { PageHeading } from '@/layouts/cabinet-layout'
import { apiRequest, moderationService } from '@/services'
import type { EventStatus } from '@/types'
import type { ModerationEvent } from '@/types'

import { useModerationCounts } from './moderation-counts'
import { useDecision } from './moderation-decision'
import { ReasonModal } from './moderation-dialogs'
import { QueueBody, ViewButton } from './moderation-queue'
import { formatDate, formatEventDateTime } from './moderation-utils'
import type { BadgeKey } from './moderation-utils'

type StatusTab = 'under_review' | 'published' | 'rejected' | 'all'
const TABS: readonly StatusTab[] = ['under_review', 'published', 'rejected', 'all']

const EVENT_BADGE: Partial<Record<EventStatus, { tone: BadgeTone; key: BadgeKey }>> = {
  under_review: { tone: 'accent', key: 'badges.underReview' },
  published: { tone: 'success', key: 'badges.published' },
  rejected: { tone: 'danger', key: 'badges.rejected' },
}

interface Category {
  id: number
  name: string
}

/** S5.02 «Події»: queue of new events with publish / reject. */
export function ModerationEventsPage() {
  const { t, i18n } = useTranslation('moderation')
  const statusT = useTranslation('status').t
  const { counts } = useModerationCounts()
  const [status, setStatus] = useState<StatusTab>('under_review')
  const [organizationId, setOrganizationId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<ModerationEvent | null>(null)
  const [isRejecting, setIsRejecting] = useState(false)

  const query = useAsyncData(
    () =>
      moderationService.events({
        status,
        organization_id: organizationId,
        category_id: categoryId,
        page,
      }),
    [status, organizationId, categoryId, page],
  )
  const organizations = useAsyncData(
    () => moderationService.organizations({ status: 'all', pageSize: 100 }),
    [],
  )
  const categories = useAsyncData(
    () => apiRequest<{ data: Category[] }>('/api/v1/categories'),
    [i18n.language],
  )
  const categoryName = useMemo(() => {
    const names = new Map(categories.data?.data.map((category) => [category.id, category.name]))
    return (id: number | null) => (id === null ? undefined : names.get(id))
  }, [categories.data])

  const { reload } = query
  const finish = useCallback(() => {
    setIsRejecting(false)
    setSelected(null)
    reload()
  }, [reload])
  const decide = useDecision(finish)

  const badge = (eventStatus: EventStatus) => {
    const config = EVENT_BADGE[eventStatus]
    return config ? (
      <Badge tone={config.tone}>{t(config.key)}</Badge>
    ) : (
      <Badge>{statusT(`event.${eventStatus}`)}</Badge>
    )
  }

  const columns: QueueColumn<ModerationEvent>[] = [
    { key: 'title', label: t('columns.event'), emphasis: true, render: (event) => event.title },
    {
      key: 'organization',
      label: t('columns.organization'),
      width: 170,
      render: (event) => event.organization.name,
    },
    {
      key: 'submitted',
      label: t('columns.submitted'),
      width: 110,
      render: (event) => formatDate(event.submitted_at ?? event.created_at),
    },
    {
      key: 'status',
      label: t('columns.status'),
      width: 150,
      render: (event) => badge(event.status),
    },
    {
      key: 'actions',
      label: t('columns.actions'),
      width: 138,
      align: 'right',
      render: (event) => <ViewButton label={t('common.view')} onClick={() => setSelected(event)} />,
    },
  ]

  const translation =
    selected?.translations.find((item) => item.locale === i18n.language) ??
    selected?.translations[0]
  const place =
    selected?.location_type === 'online'
      ? t('events.online')
      : [selected?.city, selected?.address].filter(Boolean).join(', ')

  return (
    <>
      <PageHeading eyebrow={t('panel.pageEyebrow')} title={t('events.title')} />

      <div className="flex flex-col gap-4">
        <Tabs
          label={t('events.tabsLabel')}
          options={TABS.map((tab) => ({
            value: tab,
            label:
              tab === 'under_review' && counts.events
                ? `${t(`events.tabs.${tab}`)} · ${counts.events}`
                : t(`events.tabs.${tab}`),
          }))}
          value={status}
          onChange={(value) => {
            setStatus(value)
            setPage(1)
          }}
        />
        <div className="grid grid-cols-3 gap-4">
          <Select
            label={t('events.organizationFilter')}
            options={[
              { value: '', label: t('events.allOrganizations') },
              ...(organizations.data?.data ?? []).map((org) => ({
                value: String(org.id),
                label: org.name,
              })),
            ]}
            value={organizationId}
            onChange={(event) => {
              setOrganizationId(event.target.value)
              setPage(1)
            }}
          />
          <Select
            label={t('events.categoryFilter')}
            options={[
              { value: '', label: t('events.allCategories') },
              ...(categories.data?.data ?? []).map((category) => ({
                value: String(category.id),
                label: category.name,
              })),
            ]}
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value)
              setPage(1)
            }}
          />
        </div>
      </div>

      <QueueBody query={query} emptyText={t('events.empty')} page={page} onPageChange={setPage}>
        {(rows) => (
          <QueueTable
            label={t('events.title')}
            columns={columns}
            rows={rows}
            rowKey={(event) => event.id}
          />
        )}
      </QueueBody>

      <Drawer
        isOpen={selected !== null && !isRejecting}
        onClose={() => setSelected(null)}
        title={selected?.title}
        closeLabel={t('common.close')}
        footer={
          selected?.status === 'under_review' && (
            <>
              <Button
                variant="danger"

                onClick={() => setIsRejecting(true)}
              >
                {t('common.reject')}
              </Button>
              <Button
                onClick={() =>
                  void decide(() => moderationService.approveEvent(selected.id), {
                    toastErrors: true,
                  })
                }
              >
                {t('events.publish')}
              </Button>
            </>
          )
        }
      >
        {selected && (
          <>
            {selected.banner_url ? (
              <img
                src={selected.banner_url}
                alt=""
                className="aspect-video w-full rounded-md object-cover"
              />
            ) : (
              <ImagePlaceholder ratio="16:9" className="w-full" />
            )}
            <dl className="flex flex-col gap-4">
              <DetailRow label={t('events.organization')}>{selected.organization.name}</DetailRow>
              <DetailRow label={t('events.dateAndPlace')}>
                {[formatEventDateTime(selected.start_at), place].filter(Boolean).join(' · ')}
              </DetailRow>
              {categoryName(selected.category_id) && (
                <DetailRow label={t('revisions.fields.category_id')}>
                  {categoryName(selected.category_id)}
                </DetailRow>
              )}
              {translation?.description && (
                <DetailRow label={t('events.description')}>{translation.description}</DetailRow>
              )}
            </dl>
          </>
        )}
      </Drawer>

      {selected && (
        <ReasonModal
          isOpen={isRejecting}
          title={t('events.rejectTitle')}
          requiredMessage={t('reason.requiredRejection')}
          hint={t('events.rejectHint')}
          confirmLabel={t('common.reject')}
          onClose={() => setIsRejecting(false)}
          onConfirm={(reason) => decide(() => moderationService.rejectEvent(selected.id, reason))}
        />
      )}
    </>
  )
}
