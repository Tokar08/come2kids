import { useCallback, useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Badge, Button, Drawer, Icon, QueueTable, Tabs } from '@/components'
import type { BadgeTone, QueueColumn } from '@/components'
import { useAsyncData } from '@/hooks/use-async-data'
import { PageHeading } from '@/layouts/cabinet-layout'
import { apiRequest, moderationService } from '@/services'
import type { ModerationRevision, RevisionStatus } from '@/types'

import { useModerationCounts } from './moderation-counts'
import { useDecision } from './moderation-decision'
import { BlockUserModal, ReasonModal } from './moderation-dialogs'
import { QueueBody, ViewButton } from './moderation-queue'
import { formatDate, formatDateTime, formatShortDateTime, fullName } from './moderation-utils'
import type { BadgeKey } from './moderation-utils'
import { revisionDiffLines } from './revision-diff'
import type { DiffLine } from './revision-diff'

type StatusTab = 'under_review' | 'approved' | 'rejected'
const TABS: readonly StatusTab[] = ['under_review', 'approved', 'rejected']

const REVISION_BADGE: Record<RevisionStatus, { tone: BadgeTone; key: BadgeKey }> = {
  under_review: { tone: 'accent', key: 'badges.pending' },
  approved: { tone: 'success', key: 'badges.accepted' },
  rejected: { tone: 'danger', key: 'badges.rejected' },
  withdrawn: { tone: 'neutral', key: 'badges.rejected' },
}

/** Figma DiffRow (544:1250): field · before (danger) → after (success). */
function DiffRowLine({ line }: { line: DiffLine }) {
  return (
    <div className="flex items-start gap-3">
      <span className="typo-label-s w-35 shrink-0 pt-2 text-text-muted">{line.field}</span>
      <span className="typo-body-s min-w-0 flex-1 rounded-sm bg-bg-danger px-3 py-2 break-words text-text-primary">
        {line.before}
      </span>
      <Icon icon={ArrowRight} className="mt-2.5 size-4 shrink-0 text-icon-muted" />
      <span className="typo-body-s min-w-0 flex-1 rounded-sm bg-bg-success px-3 py-2 break-words text-text-primary">
        {line.after}
      </span>
    </div>
  )
}

/** S5.03 «Зміни подій»: changes to published events, compared field by field. */
export function ModerationRevisionsPage() {
  const { t, i18n } = useTranslation('moderation')
  const { counts } = useModerationCounts()
  const [status, setStatus] = useState<StatusTab>('under_review')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<ModerationRevision | null>(null)
  const [isRejecting, setIsRejecting] = useState(false)
  const [blockUser, setBlockUser] = useState<{ id: number; name: string } | null>(null)

  const query = useAsyncData(() => moderationService.revisions({ status, page }), [status, page])
  const categories = useAsyncData(
    () => apiRequest<{ data: { id: number; name: string }[] }>('/api/v1/categories'),
    [i18n.language],
  )

  const { reload } = query
  const finish = useCallback(() => {
    setIsRejecting(false)
    setBlockUser(null)
    setSelected(null)
    reload()
  }, [reload])
  const decide = useDecision(finish)

  const lines = useMemo(() => {
    if (!selected?.changes) return []
    const categoryNames = new Map(categories.data?.data.map((item) => [item.id, item.name]))
    const fields: Record<string, string> = t('revisions.fields', { returnObjects: true })
    const localeSuffix = (locale: string) => (locale ? ` (${locale.toUpperCase()})` : '')
    return revisionDiffLines(selected.changes, {
      fields,
      price: (ticket) => t('revisions.price', { name: ticket }),
      quantity: (ticket) => t('revisions.quantityOf', { name: ticket }),
      ticketName: (ticket) => t('revisions.ticketName', { name: ticket }),
      title: (locale) => `${fields.title}${localeSuffix(locale)}`,
      description: (locale) => `${fields.description}${localeSuffix(locale)}`,
      images: t('revisions.images'),
      empty: '—',
      formatDateTime: formatShortDateTime,
      category: (id) => categoryNames.get(id),
    })
  }, [selected, categories.data, t])

  const columns: QueueColumn<ModerationRevision>[] = [
    {
      key: 'event',
      label: t('columns.event'),
      emphasis: true,
      render: (revision) => revision.event.title,
    },
    {
      key: 'organization',
      label: t('columns.organization'),
      width: 170,
      render: (revision) => revision.event.organization.name,
    },
    {
      key: 'submitted',
      label: t('columns.submitted'),
      width: 110,
      render: (revision) => formatDate(revision.created_at),
    },
    {
      key: 'status',
      label: t('columns.status'),
      width: 150,
      render: (revision) => (
        <Badge tone={REVISION_BADGE[revision.status].tone}>
          {t(REVISION_BADGE[revision.status].key)}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: t('columns.actions'),
      width: 138,
      align: 'right',
      render: (revision) => (
        <ViewButton label={t('common.view')} onClick={() => setSelected(revision)} />
      ),
    },
  ]

  return (
    <>
      <PageHeading eyebrow={t('panel.pageEyebrow')} title={t('revisions.title')} />

      <Tabs
        label={t('revisions.tabsLabel')}
        options={TABS.map((tab) => ({
          value: tab,
          label:
            tab === 'under_review' && counts.revisions
              ? `${t(`revisions.tabs.${tab}`)} · ${counts.revisions}`
              : t(`revisions.tabs.${tab}`),
        }))}
        value={status}
        onChange={(value) => {
          setStatus(value)
          setPage(1)
        }}
      />

      <QueueBody query={query} emptyText={t('revisions.empty')} page={page} onPageChange={setPage}>
        {(rows) => (
          <QueueTable
            label={t('revisions.title')}
            columns={columns}
            rows={rows}
            rowKey={(revision) => revision.id}
          />
        )}
      </QueueBody>

      <Drawer
        isOpen={selected !== null && !isRejecting && blockUser === null}
        onClose={() => setSelected(null)}
        title={selected?.event.title}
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
                  void decide(() => moderationService.approveRevision(selected.id), {
                    toastErrors: true,
                  })
                }
              >
                {t('revisions.apply')}
              </Button>
            </>
          )
        }
      >
        {selected && (
          <>
            <p className="typo-body-s text-text-secondary">
              {t('common.submittedBy', {
                name: fullName(selected.submitted_by),
                date: formatDateTime(selected.created_at),
              })}
            </p>
            {lines.length > 0 ? (
              <div className="flex flex-col gap-3">
                {lines.map((line) => (
                  <DiffRowLine key={line.key} line={line} />
                ))}
              </div>
            ) : (
              <p className="typo-body-m text-text-secondary">
                {selected.rejection_reason ?? t('revisions.noChanges')}
              </p>
            )}
            {selected.submitted_by && (
              <Button
                variant="ghost"
                className="typo-label-m h-auto self-start px-0 hover:bg-transparent hover:underline"
                onClick={() =>
                  selected.submitted_by &&
                  setBlockUser({
                    id: selected.submitted_by.id,
                    name: `${fullName(selected.submitted_by)} · ${selected.submitted_by.email}`,
                  })
                }
              >
                {t('common.blockUserLink')}
              </Button>
            )}
          </>
        )}
      </Drawer>

      {selected && (
        <ReasonModal
          isOpen={isRejecting}
          title={t('revisions.rejectTitle')}
          requiredMessage={t('reason.requiredRejection')}
          hint={t('revisions.rejectHint')}
          confirmLabel={t('common.reject')}
          onClose={() => setIsRejecting(false)}
          onConfirm={(reason) =>
            decide(() => moderationService.rejectRevision(selected.id, reason))
          }
        />
      )}
      <BlockUserModal
        user={blockUser}
        onClose={() => setBlockUser(null)}
        onConfirm={(userId, reason) => decide(() => moderationService.blockUser(userId, reason))}
      />
    </>
  )
}
