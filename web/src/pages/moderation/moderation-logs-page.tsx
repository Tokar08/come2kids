import { useState } from 'react'
import { Info } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Badge, Button, Icon, Input, QueueTable, Select } from '@/components'
import type { BadgeTone, QueueColumn } from '@/components'
import { useAsyncData } from '@/hooks/use-async-data'
import { PageHeading } from '@/layouts/cabinet-layout'
import { moderationService } from '@/services'
import type { ActivityLog, ModerationLog } from '@/types'
import { cn } from '@/utils'

import { QueueBody } from './moderation-queue'
import { formatDateTime } from './moderation-utils'

type Mode = 'decisions' | 'activity'

const ENTITY_TYPES = ['User', 'Organization', 'Event', 'EventRevision', 'Appeal'] as const
const DECISIONS = [
  'approved',
  'rejected',
  'blocked',
  'unblocked',
  'appeal_submitted',
  'appeal_accepted',
  'appeal_rejected',
] as const
/** Actions written by `ActivityLogger` across the API. */
const ACTIVITY_ACTIONS = [
  'user.login',
  'user.register',
  'user.email_confirm',
  'user.password_reset',
  'user.profile_update',
  'organization.create',
  'organization.update',
  'organization.manager_add',
  'organization.manager_remove',
  'event.create',
  'event.update',
  'event.delete',
  'event.status_transition',
  'order.create',
  'payment.status_changed',
  'ticket.download',
  'question.create',
  'question.delete',
  'review.create',
  'review.update',
  'review.delete',
  'appeal.create',
  'appeal.submitted',
  'moderation.user.blocked',
  'moderation.user.unblocked',
  'moderation.organization.blocked',
  'moderation.organization.unblocked',
  'job.discarded',
] as const

const DECISION_TONE: Record<string, BadgeTone> = {
  approved: 'success',
  unblocked: 'success',
  appeal_accepted: 'success',
  rejected: 'danger',
  blocked: 'danger',
  appeal_rejected: 'danger',
  appeal_submitted: 'accent',
}

/** Figma segmented pill (715:17650): active = page background, info icon. */
function ModeToggle({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: Mode
  options: { value: Mode; label: string }[]
  onChange: (mode: Mode) => void
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-9">
      {options.map((option) => {
        const isActive = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              'typo-button-l inline-flex h-14 cursor-pointer items-center gap-3 rounded-full border-3 border-border-accent pr-4 pl-6 shadow-elevation-2 transition-colors',
              'focus-visible:shadow-focus-ring focus-visible:outline-none',
              isActive ? 'bg-bg-page text-text-primary' : 'bg-bg-raised pr-6 text-text-secondary',
            )}
          >
            {option.label}
            {isActive && <Icon icon={Info} className="size-5.5 text-icon-brand" />}
          </button>
        )
      })}
    </div>
  )
}

/** Start / end of a picked day in UTC, as `activity-logs?from=&to=` expects ISO 8601. */
const dayStart = (day: string) => (day ? `${day}T00:00:00Z` : '')
const dayEnd = (day: string) => (day ? `${day}T23:59:59Z` : '')

/** S5.06 «Журнал дій»: moderation decisions and user activity (MongoDB). */
export function ModerationLogsPage() {
  const { t } = useTranslation('moderation')
  const [mode, setMode] = useState<Mode>('activity')

  return (
    <>
      <PageHeading eyebrow={t('panel.pageEyebrow')} title={t('logs.title')} />
      <ModeToggle
        label={t('logs.modeLabel')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'decisions', label: t('logs.decisions') },
          { value: 'activity', label: t('logs.activity') },
        ]}
      />
      {mode === 'activity' ? <ActivityLogs /> : <DecisionLogs />}
    </>
  )
}

function ActivityLogs() {
  const { t } = useTranslation('moderation')
  const [userId, setUserId] = useState('')
  const [action, setAction] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const query = useAsyncData(
    () =>
      moderationService.activityLogs({
        user_id: /^\d+$/.test(userId) ? userId : '',
        action,
        from: dayStart(from),
        to: dayEnd(to),
        page,
      }),
    [userId, action, from, to, page],
  )

  const filter = (setter: (value: string) => void) => (value: string) => {
    setter(value)
    setPage(1)
  }

  const columns: QueueColumn<ActivityLog>[] = [
    {
      key: 'user',
      label: t('columns.user'),
      emphasis: true,
      render: (log) =>
        log.user_id === null ? (
          t('logs.guest')
        ) : (
          <>
            <span className="block">#{log.user_id}</span>
            <span className="typo-body-m block">{t('logs.user', { id: log.user_id })}</span>
          </>
        ),
    },
    {
      key: 'action',
      label: t('columns.actionAndObject'),
      width: 170,
      render: (log) => (
        <span className="flex flex-col gap-1">
          <span>{log.action}</span>
          {log.entity_type && (
            <span>
              {log.entity_type} #{log.entity_id}
            </span>
          )}
        </span>
      ),
    },
    {
      key: 'date',
      label: t('columns.date'),
      width: 110,
      render: (log) => formatDateTime(log.timestamp),
    },
    {
      key: 'result',
      label: t('columns.decision'),
      width: 150,
      render: (log) =>
        log.result === 'success' ? (
          <Badge tone="success">{t('logs.success')}</Badge>
        ) : (
          <Badge tone="danger">{t('logs.failure')}</Badge>
        ),
    },
    {
      key: 'expand',
      label: '',
      width: 64,
      align: 'right',
      render: (log) => {
        const isOpen = expandedId === log.id
        return (
          <Button
            variant="secondary"
            aria-expanded={isOpen}
            aria-label={isOpen ? t('logs.collapse') : t('logs.expand')}
            size="m"
            className="typo-button-s"
            onClick={() => setExpandedId(isOpen ? null : log.id)}
          >
            {isOpen ? '−' : '+'}
          </Button>
        )
      },
    },
  ]

  return (
    <>
      <div className="grid grid-cols-4 gap-4">
        <Input
          label={t('logs.userId')}
          inputMode="numeric"
          value={userId}
          onChange={(event) => filter(setUserId)(event.target.value.trim())}
        />
        <Select
          label={t('logs.action')}
          options={[
            { value: '', label: t('common.all') },
            ...ACTIVITY_ACTIONS.map((value) => ({ value, label: value })),
          ]}
          value={action}
          onChange={(event) => filter(setAction)(event.target.value)}
        />
        <Input
          type="date"
          label={t('logs.from')}
          value={from}
          max={to || undefined}
          onChange={(event) => filter(setFrom)(event.target.value)}
        />
        <Input
          type="date"
          label={t('logs.to')}
          value={to}
          min={from || undefined}
          onChange={(event) => filter(setTo)(event.target.value)}
        />
      </div>

      <QueueBody
        query={query}
        emptyTitle={t('logs.title')}
        emptyText={t('logs.empty')}
        page={page}
        onPageChange={setPage}
      >
        {(rows) => (
          <QueueTable
            label={t('logs.activity')}
            columns={columns}
            rows={rows}
            rowKey={(log) => log.id}
            renderExpanded={(log) => (expandedId === log.id ? <ActivityDetails log={log} /> : null)}
          />
        )}
      </QueueBody>
    </>
  )
}

/** Expanded entry (727:18917): metadata JSON, IP, request id, user agent. */
function ActivityDetails({ log }: { log: ActivityLog }) {
  const { t } = useTranslation('moderation')
  return (
    <div className="typo-body-s flex flex-wrap gap-x-10 gap-y-4 rounded-lg bg-bg-raised px-10 py-5 text-text-muted">
      <div className="min-w-0 flex-1">
        <p>{t('logs.metadata')}:</p>
        <pre className="font-sans break-words whitespace-pre-wrap">
          {JSON.stringify(log.metadata ?? {}, null, 2)}
        </pre>
      </div>
      <dl className="typo-label-s grid min-w-0 flex-1 grid-cols-[auto_1fr] content-center gap-x-2 gap-y-1">
        <dt>IP:</dt>
        <dd className="break-all">{log.ip ?? '—'}</dd>
        <dt>Request ID:</dt>
        <dd className="break-all">{log.request_id ?? '—'}</dd>
        <dt>User-Agent:</dt>
        <dd className="break-words">{log.user_agent ?? '—'}</dd>
      </dl>
    </div>
  )
}

function DecisionLogs() {
  const { t } = useTranslation('moderation')
  const [entityType, setEntityType] = useState('')
  const [decision, setDecision] = useState('')
  const [moderatorId, setModeratorId] = useState('')
  const [page, setPage] = useState(1)

  const query = useAsyncData(
    () =>
      moderationService.logs({
        entity_type: entityType,
        decision,
        moderator_id: /^\d+$/.test(moderatorId) ? moderatorId : '',
        page,
      }),
    [entityType, decision, moderatorId, page],
  )

  const entityLabel = (type: string) =>
    (ENTITY_TYPES as readonly string[]).includes(type)
      ? t(`logs.entities.${type as (typeof ENTITY_TYPES)[number]}`)
      : type
  const decisionLabel = (value: string) =>
    (DECISIONS as readonly string[]).includes(value)
      ? t(`logs.decisionsMap.${value as (typeof DECISIONS)[number]}`)
      : value

  const columns: QueueColumn<ModerationLog>[] = [
    {
      key: 'moderator',
      label: t('columns.user'),
      emphasis: true,
      render: (log) => (
        <>
          <span className="block">#{log.moderator_id}</span>
          <span className="typo-body-m block">{t('logs.moderator', { id: log.moderator_id })}</span>
        </>
      ),
    },
    {
      key: 'object',
      label: t('columns.actionAndObject'),
      width: 170,
      render: (log) => (
        <span className="flex flex-col gap-1">
          <span>
            {entityLabel(log.entity_type)} #{log.entity_id}
          </span>
          {log.reason && <span className="text-text-muted">{log.reason}</span>}
        </span>
      ),
    },
    {
      key: 'date',
      label: t('columns.date'),
      width: 110,
      render: (log) => formatDateTime(log.created_at),
    },
    {
      key: 'decision',
      label: t('columns.decision'),
      width: 150,
      render: (log) => (
        <Badge tone={DECISION_TONE[log.decision] ?? 'neutral'}>{decisionLabel(log.decision)}</Badge>
      ),
    },
  ]

  return (
    <>
      <div className="grid grid-cols-3 gap-4">
        <Select
          label={t('logs.entity')}
          options={[
            { value: '', label: t('logs.allEntities') },
            ...ENTITY_TYPES.map((value) => ({ value, label: entityLabel(value) })),
          ]}
          value={entityType}
          onChange={(event) => {
            setEntityType(event.target.value)
            setPage(1)
          }}
        />
        <Select
          label={t('columns.decision')}
          options={[
            { value: '', label: t('logs.allDecisions') },
            ...DECISIONS.map((value) => ({ value, label: decisionLabel(value) })),
          ]}
          value={decision}
          onChange={(event) => {
            setDecision(event.target.value)
            setPage(1)
          }}
        />
        <Input
          label={t('logs.moderatorId')}
          inputMode="numeric"
          value={moderatorId}
          onChange={(event) => {
            setModeratorId(event.target.value.trim())
            setPage(1)
          }}
        />
      </div>

      <QueueBody
        query={query}
        emptyTitle={t('logs.title')}
        emptyText={t('logs.empty')}
        page={page}
        onPageChange={setPage}
      >
        {(rows) => (
          <QueueTable
            label={t('logs.decisions')}
            columns={columns}
            rows={rows}
            rowKey={(log) => log.id}
          />
        )}
      </QueueBody>
    </>
  )
}
