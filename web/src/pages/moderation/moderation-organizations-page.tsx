import { useCallback, useMemo, useState } from 'react'
import { Ban, LockOpen } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Badge, Button, DetailRow, Drawer, QueueTable, Select, Tabs } from '@/components'
import type { BadgeTone, QueueColumn } from '@/components'
import { useAsyncData } from '@/hooks/use-async-data'
import { PageHeading } from '@/layouts/cabinet-layout'
import { moderationService } from '@/services'
import type { OrganizationStatus } from '@/types'
import type { ModerationOrganization } from '@/types'

import { BlockUserModal, ReasonModal } from './moderation-dialogs'
import { useModerationCounts } from './moderation-counts'
import { useDecision } from './moderation-decision'
import { ExtraAction, QueueBody, ViewButton } from './moderation-queue'
import { formatDate, fullName, nameWithEmail } from './moderation-utils'
import type { BadgeKey } from './moderation-utils'

type StatusTab = OrganizationStatus | 'all'
const TABS: readonly StatusTab[] = ['pending_approval', 'approved', 'rejected', 'blocked', 'all']

const ORGANIZATION_BADGE: Record<OrganizationStatus, { tone: BadgeTone; key: BadgeKey }> = {
  pending_approval: { tone: 'accent', key: 'badges.pending' },
  approved: { tone: 'success', key: 'badges.approved' },
  rejected: { tone: 'danger', key: 'badges.rejected' },
  blocked: { tone: 'danger', key: 'badges.blocked' },
}

type Dialog = 'reject' | 'block' | 'unblock' | null

/** S5.01 «Організації»: queue of organization requests with approve / reject / block. */
export function ModerationOrganizationsPage() {
  const { t, i18n } = useTranslation('moderation')
  const [status, setStatus] = useState<StatusTab>('pending_approval')
  const [city, setCity] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<ModerationOrganization | null>(null)
  const [dialog, setDialog] = useState<Dialog>(null)
  const [blockOwner, setBlockOwner] = useState<{ id: number; name: string } | null>(null)

  const query = useAsyncData(
    () => moderationService.organizations({ status, city, page }),
    [status, city, page],
  )
  const { counts } = useModerationCounts()
  // API gap: no list of cities, so the filter offers the cities of known organizations.
  const known = useAsyncData(
    () => moderationService.organizations({ status: 'all', pageSize: 100 }),
    [],
  )
  const cityOptions = useMemo(() => {
    const names = new Set<string>()
    known.data?.data.forEach((org) => org.city && names.add(org.city))
    if (city) names.add(city)
    return [...names]
      .sort((a, b) => a.localeCompare(b, 'uk'))
      .map((name) => ({ value: name, label: name }))
  }, [known.data, city])

  const { reload } = query
  const finish = useCallback(() => {
    setDialog(null)
    setBlockOwner(null)
    setSelected(null)
    reload()
  }, [reload])
  const decide = useDecision(finish)

  const tabLabel = (tab: StatusTab) => {
    const label = t(`organizations.tabs.${tab}`)
    const total = counts.organizations
    return tab === 'pending_approval' && total ? `${label} · ${total}` : label
  }

  const badge = (status: OrganizationStatus) => (
    <Badge tone={ORGANIZATION_BADGE[status].tone}>{t(ORGANIZATION_BADGE[status].key)}</Badge>
  )

  const columns: QueueColumn<ModerationOrganization>[] = [
    { key: 'name', label: t('columns.name'), emphasis: true, render: (org) => org.name },
    {
      key: 'owner',
      label: t('columns.owner'),
      width: 170,
      render: (org) => org.owner?.email ?? '—',
    },
    {
      key: 'submitted',
      label: t('columns.submitted'),
      width: 110,
      render: (org) => formatDate(org.created_at),
    },
    { key: 'status', label: t('columns.status'), width: 150, render: (org) => badge(org.status) },
    {
      key: 'actions',
      label: t('columns.actions'),
      width: 138,
      align: 'right',
      render: (org) => <ViewButton label={t('common.view')} onClick={() => setSelected(org)} />,
    },
  ]

  const translation =
    selected?.translations.find((item) => item.locale === i18n.language) ??
    selected?.translations[0]
  const contacts = [selected?.contact_email, selected?.phone, selected?.website].filter(Boolean)
  const address = [selected?.city, selected?.address].filter(Boolean).join(', ')

  return (
    <>
      <PageHeading eyebrow={t('panel.pageEyebrow')} title={t('organizations.title')} />

      <div className="flex flex-col gap-4">
        <Tabs
          label={t('organizations.tabsLabel')}
          options={TABS.map((tab) => ({ value: tab, label: tabLabel(tab) }))}
          value={status}
          onChange={(value) => {
            setStatus(value)
            setPage(1)
          }}
        />
        <Select
          label={t('organizations.city')}
          options={[{ value: '', label: t('organizations.allCities') }, ...cityOptions]}
          value={city}
          onChange={(event) => {
            setCity(event.target.value)
            setPage(1)
          }}
        />
      </div>

      <QueueBody
        query={query}
        emptyText={t('organizations.empty')}
        page={page}
        onPageChange={setPage}
      >
        {(rows) => (
          <QueueTable
            label={t('organizations.title')}
            columns={columns}
            rows={rows}
            rowKey={(org) => org.id}
          />
        )}
      </QueueBody>

      <Drawer
        isOpen={selected !== null && dialog === null && blockOwner === null}
        onClose={() => setSelected(null)}
        title={selected?.name}
        closeLabel={t('common.close')}
        footer={
          selected?.status === 'pending_approval' && (
            <>
              <Button
                variant="danger"

                onClick={() => setDialog('reject')}
              >
                {t('common.reject')}
              </Button>
              <Button
                onClick={() =>
                  void decide(() => moderationService.approveOrganization(selected.id), {
                    toastErrors: true,
                  })
                }
              >
                {t('common.approve')}
              </Button>
            </>
          )
        }
      >
        {selected && (
          <>
            <div className="self-start">{badge(selected.status)}</div>
            <dl className="flex flex-col gap-4">
              {translation?.description && (
                <DetailRow label={t('organizations.description')}>
                  {translation.description}
                </DetailRow>
              )}
              {contacts.length > 0 && (
                <DetailRow label={t('organizations.contacts')}>{contacts.join(' · ')}</DetailRow>
              )}
              {address && <DetailRow label={t('organizations.address')}>{address}</DetailRow>}
              <DetailRow label={t('organizations.owner')}>
                {nameWithEmail(selected.owner)}
              </DetailRow>
            </dl>
            <hr className="border-border-subtle" />
            <div className="flex flex-col items-start gap-1">
              {selected.status === 'blocked' ? (
                <ExtraAction
                  icon={LockOpen}
                  label={t('organizations.unblockOrganization')}
                  onClick={() => setDialog('unblock')}
                />
              ) : (
                <ExtraAction
                  icon={Ban}
                  label={t('organizations.blockOrganization')}
                  onClick={() => setDialog('block')}
                />
              )}
              {selected.owner && (
                <ExtraAction
                  icon={Ban}
                  label={t('organizations.blockOwner')}
                  onClick={() =>
                    selected.owner &&
                    setBlockOwner({
                      id: selected.owner.id,
                      name: `${fullName(selected.owner)} · ${selected.owner.email}`,
                    })
                  }
                />
              )}
            </div>
          </>
        )}
      </Drawer>

      {selected && (
        <>
          <ReasonModal
            isOpen={dialog === 'reject'}
            title={t('organizations.rejectTitle')}
            requiredMessage={t('reason.requiredRejection')}
            hint={t('organizations.rejectHint')}
            confirmLabel={t('common.reject')}
            onClose={() => setDialog(null)}
            onConfirm={(reason) =>
              decide(() => moderationService.rejectOrganization(selected.id, reason))
            }
          />
          <ReasonModal
            isOpen={dialog === 'block'}
            title={t('organizations.blockTitle')}
            hint={t('organizations.blockHint')}
            confirmLabel={t('block.confirm')}
            onClose={() => setDialog(null)}
            onConfirm={(reason) =>
              decide(() => moderationService.blockOrganization(selected.id, reason))
            }
          />
          <ReasonModal
            isOpen={dialog === 'unblock'}
            title={t('organizations.unblockOrganization')}
            confirmLabel={t('organizations.unblockOrganization')}
            required={false}
            onClose={() => setDialog(null)}
            onConfirm={(reason) =>
              decide(() => moderationService.unblockOrganization(selected.id, reason || undefined))
            }
          />
        </>
      )}
      <BlockUserModal
        user={blockOwner}
        onClose={() => setBlockOwner(null)}
        onConfirm={(userId, reason) => decide(() => moderationService.blockUser(userId, reason))}
      />
    </>
  )
}
