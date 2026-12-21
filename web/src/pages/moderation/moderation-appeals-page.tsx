import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Badge, Button, DetailRow, Drawer, QueueTable, Select, Tabs, Textarea } from '@/components'
import type { BadgeTone, QueueColumn } from '@/components'
import { useAsyncData } from '@/hooks/use-async-data'
import { PageHeading } from '@/layouts/cabinet-layout'
import { moderationService } from '@/services'
import type { AppealStatus, ModerationAppeal } from '@/types'

import { useModerationCounts } from './moderation-counts'
import { useDecision } from './moderation-decision'
import { QueueBody, ViewButton } from './moderation-queue'
import { formatDate, fullName, reasonErrorOf } from './moderation-utils'
import type { BadgeKey } from './moderation-utils'

type StatusTab = AppealStatus | 'all'
const TABS: readonly StatusTab[] = ['open', 'accepted', 'rejected', 'all']

const APPEAL_BADGE: Record<AppealStatus, { tone: BadgeTone; key: BadgeKey }> = {
  open: { tone: 'accent', key: 'badges.open' },
  accepted: { tone: 'success', key: 'badges.accepted' },
  rejected: { tone: 'danger', key: 'badges.rejected' },
}

/** Who is appealing: the blocked user, or the blocked organization. */
function appellantName(appeal: ModerationAppeal): string {
  if (appeal.target_type === 'Organization') return appeal.target.name ?? '—'
  const name = fullName({
    first_name: appeal.target.first_name ?? null,
    last_name: appeal.target.last_name ?? null,
  })
  return name === '—' ? (appeal.target.email ?? '—') : name
}

/** S5.04 «Апеляції»: appeals against blocks; accept unblocks the target. */
export function ModerationAppealsPage() {
  const { t } = useTranslation('moderation')
  const { counts } = useModerationCounts()
  const [status, setStatus] = useState<StatusTab>('open')
  const [targetType, setTargetType] = useState('')
  const [direction, setDirection] = useState<'desc' | 'asc'>('desc')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<ModerationAppeal | null>(null)
  const [decision, setDecision] = useState('')
  const [decisionError, setDecisionError] = useState<string>()
  const [pending, setPending] = useState<'accept' | 'reject' | null>(null)

  const query = useAsyncData(
    () =>
      moderationService.appeals({
        status,
        target_type: targetType,
        sort: 'created_at',
        direction,
        page,
      }),
    [status, targetType, direction, page],
  )

  const open = (appeal: ModerationAppeal | null) => {
    setSelected(appeal)
    setDecision('')
    setDecisionError(undefined)
  }

  const { reload } = query
  const finish = useCallback(() => {
    setSelected(null)
    reload()
  }, [reload])
  const decide = useDecision(finish)

  const run = async (kind: 'accept' | 'reject') => {
    if (!selected) return
    const reason = decision.trim()
    if (kind === 'reject' && !reason) {
      setDecisionError(t('appeals.reasonRequired'))
      return
    }
    setPending(kind)
    try {
      await decide(() =>
        kind === 'accept'
          ? moderationService.acceptAppeal(selected.id, reason || undefined)
          : moderationService.rejectAppeal(selected.id, reason),
      )
    } catch (error) {
      setDecisionError(reasonErrorOf(error) ?? t('common.loadFailed'))
    } finally {
      setPending(null)
    }
  }

  const columns: QueueColumn<ModerationAppeal>[] = [
    {
      key: 'appellant',
      label: t('columns.appellant'),
      emphasis: true,
      render: appellantName,
    },
    {
      key: 'type',
      label: t('columns.type'),
      width: 170,
      render: (appeal) =>
        appeal.target_type === 'User' ? t('appeals.user') : t('appeals.organization'),
    },
    {
      key: 'submitted',
      label: t('columns.submitted'),
      width: 110,
      render: (appeal) => formatDate(appeal.created_at),
    },
    {
      key: 'status',
      label: t('columns.status'),
      width: 150,
      render: (appeal) => (
        <Badge tone={APPEAL_BADGE[appeal.status].tone}>{t(APPEAL_BADGE[appeal.status].key)}</Badge>
      ),
    },
    {
      key: 'actions',
      label: t('columns.actions'),
      width: 138,
      align: 'right',
      render: (appeal) => <ViewButton label={t('common.view')} onClick={() => open(appeal)} />,
    },
  ]

  const target = selected?.target
  const blockLine = [target?.block_reason, formatDate(target?.blocked_at)]
    .filter((part) => part && part !== '—')
    .join(' · ')

  return (
    <>
      <PageHeading eyebrow={t('panel.pageEyebrow')} title={t('appeals.title')} />

      <div className="flex flex-col gap-4">
        <Tabs
          label={t('appeals.tabsLabel')}
          options={TABS.map((tab) => ({
            value: tab,
            label:
              tab === 'open' && counts.appeals
                ? `${t(`appeals.tabs.${tab}` as never)} · ${counts.appeals}`
                : t(`appeals.tabs.${tab}` as never),
          }))}
          value={status}
          onChange={(value) => {
            setStatus(value)
            setPage(1)
          }}
        />
        <div className="grid grid-cols-2 gap-4">
          <Select
            label={t('appeals.typeFilter')}
            options={[
              { value: '', label: t('appeals.allTypes') },
              { value: 'User', label: t('appeals.user') },
              { value: 'Organization', label: t('appeals.organization') },
            ]}
            value={targetType}
            onChange={(event) => {
              setTargetType(event.target.value)
              setPage(1)
            }}
          />
          <Select
            label={t('appeals.sort')}
            options={[
              { value: 'desc', label: t('appeals.newestFirst') },
              { value: 'asc', label: t('appeals.oldestFirst') },
            ]}
            value={direction}
            onChange={(event) => {
              setDirection(event.target.value === 'asc' ? 'asc' : 'desc')
              setPage(1)
            }}
          />
        </div>
      </div>

      <QueueBody query={query} emptyText={t('appeals.empty')} page={page} onPageChange={setPage}>
        {(rows) => (
          <QueueTable
            label={t('appeals.title')}
            columns={columns}
            rows={rows}
            rowKey={(appeal) => appeal.id}
          />
        )}
      </QueueBody>

      <Drawer
        isOpen={selected !== null}
        onClose={() => open(null)}
        title={selected ? t('appeals.drawerTitle', { name: appellantName(selected) }) : undefined}
        closeLabel={t('common.close')}
        footer={
          selected?.status === 'open' && (
            <>
              <Button
                variant="danger"

                isLoading={pending === 'reject'}
                disabled={pending !== null}
                onClick={() => void run('reject')}
              >
                {t('common.reject')}
              </Button>
              <Button
                isLoading={pending === 'accept'}
                disabled={pending !== null}
                onClick={() => void run('accept')}
              >
                {t('appeals.accept')}
              </Button>
            </>
          )
        }
      >
        {selected && (
          <>
            <div className="self-start">
              <Badge tone={APPEAL_BADGE[selected.status].tone}>
                {t(APPEAL_BADGE[selected.status].key)}
              </Badge>
            </div>
            <dl className="flex flex-col gap-4">
              {blockLine && <DetailRow label={t('appeals.blockReason')}>{blockLine}</DetailRow>}
              <DetailRow label={t('appeals.message')}>{selected.message}</DetailRow>
              {selected.submitted_by && (
                <DetailRow label={t('appeals.user')}>
                  {[fullName(selected.submitted_by), selected.submitted_by.email].join(' · ')}
                </DetailRow>
              )}
              {selected.status !== 'open' && selected.decision_reason && (
                <DetailRow label={t('appeals.decision')}>{selected.decision_reason}</DetailRow>
              )}
            </dl>
            {selected.status === 'open' && (
              <Textarea
                label={t('appeals.decision')}
                placeholder={t('appeals.decisionPlaceholder')}
                value={decision}
                maxLength={2000}
                error={decisionError}
                onChange={(event) => {
                  setDecision(event.target.value)
                  if (decisionError) setDecisionError(undefined)
                }}
              />
            )}
          </>
        )}
      </Drawer>
    </>
  )
}
