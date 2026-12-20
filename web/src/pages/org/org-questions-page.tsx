import { Fragment, useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { AnswerForm, Button, Modal, QuestionCard, Tabs, relativeTime } from '@/components'
import { useAsyncData } from '@/hooks/use-async-data'
import { PageHeading } from '@/layouts/cabinet-layout'
import { useDecision } from '@/pages/moderation/moderation-decision'
import { QueueBody } from '@/pages/moderation/moderation-queue'
import { errorMessageOf, fullName } from '@/pages/moderation/moderation-utils'
import { orgFeedbackService, questionsService } from '@/services'
import type { Paginated, Question } from '@/types'

import { useCurrentOrganization } from './current-organization'

type Tab = 'organization' | 'events'

interface EventQuestion extends Question {
  eventTitle?: string | null
}

/**
 * «Про події» has no single endpoint: questions of every organization event are fetched
 * (`GET /events/{id}/questions`) and merged newest first. Fine for a cabinet with tens of
 * events; a combined endpoint would be needed beyond that.
 */
async function loadEventQuestions(organizationId: number): Promise<Paginated<EventQuestion>> {
  const events = await orgFeedbackService.organizationEvents(organizationId, { pageSize: 50 })
  const perEvent = await Promise.all(
    events.data.map(async (event) => {
      const questions = await orgFeedbackService.eventQuestions(event.id, { pageSize: 50 })
      return questions.data.map((question) => ({ ...question, eventTitle: event.title }))
    }),
  )
  const data = perEvent.flat().sort((a, b) => b.created_at.localeCompare(a.created_at))
  return {
    data,
    pagination: { page: 1, pageSize: data.length, totalCount: data.length, totalPages: 1 },
  }
}

/** S4.09 «Питання»: questions about the organization and its events, answered by the team. */
export function OrgQuestionsPage() {
  const { t, i18n } = useTranslation('moderation')
  const tc = useTranslation('common').t
  const organization = useCurrentOrganization()
  const [tab, setTab] = useState<Tab>('organization')
  const [page, setPage] = useState(1)
  const [answeringId, setAnsweringId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState<Question | null>(null)
  const [isDeleteBusy, setIsDeleteBusy] = useState(false)

  const query = useAsyncData<Paginated<EventQuestion>>(
    () =>
      tab === 'organization'
        ? orgFeedbackService.organizationQuestions(organization.id, { page })
        : loadEventQuestions(organization.id),
    [tab, organization.id, page],
  )

  const { reload } = query
  const finish = useCallback(() => {
    setAnsweringId(null)
    setDeleting(null)
    reload()
  }, [reload])
  const decide = useDecision(finish)

  const when = (iso: string) => relativeTime(iso, i18n.language)

  const confirmDelete = async () => {
    if (!deleting) return
    setIsDeleteBusy(true)
    await decide(() => questionsService.remove(deleting.id), { toastErrors: true })
    setIsDeleteBusy(false)
  }

  return (
    <>
      <PageHeading eyebrow={t('org.pageEyebrow')} title={t('org.questions.title')} />

      <Tabs
        label={t('org.questions.tabsLabel')}
        options={[
          { value: 'organization', label: t('org.questions.tabs.organization') },
          { value: 'events', label: t('org.questions.tabs.events') },
        ]}
        value={tab}
        onChange={(value: Tab) => {
          setTab(value)
          setPage(1)
          setAnsweringId(null)
        }}
      />

      <QueueBody
        query={query}
        emptyTitle={t('org.questions.emptyTitle')}
        emptyText={t('org.questions.empty')}
        page={page}
        onPageChange={setPage}
      >
        {(rows) => (
          <div className="flex flex-col gap-4">
            {rows.map((question) => (
              <Fragment key={question.id}>
                <QuestionCard
                  author={{
                    firstName: question.author.first_name,
                    lastName: question.author.last_name,
                  }}
                  time={
                    question.eventTitle
                      ? `${when(question.created_at)} · ${t('org.questions.aboutEvent', {
                          title: question.eventTitle,
                        })}`
                      : when(question.created_at)
                  }
                  text={question.text}
                  answers={question.answers.map((answer) => ({
                    id: answer.id,
                    authorName:
                      answer.author.platform_role === 'moderator'
                        ? t('questions.answerAuthor')
                        : organization.name,
                    roleLabel:
                      answer.author.platform_role === 'moderator'
                        ? t('questions.moderatorBadge')
                        : t('questions.organizerBadge'),
                    time: when(answer.created_at),
                    text: answer.text,
                  }))}
                  answerLabel={
                    question.answers.length === 0 && answeringId !== question.id
                      ? t('questions.answer')
                      : undefined
                  }
                  onAnswer={() => setAnsweringId(question.id)}
                  hideLabel={t('questions.hide')}
                  onHide={() =>
                    void decide(() => questionsService.hide(question.id), { toastErrors: true })
                  }
                  deleteLabel={t('questions.delete')}
                  onDelete={() => setDeleting(question)}
                />
                {answeringId === question.id && (
                  <AnswerForm
                    title={t('org.questions.answerTitle', { name: fullName(question.author) })}
                    label={t('org.questions.answerLabel')}
                    submitLabel={t('questions.publishAnswer')}
                    cancelLabel={t('common.cancel')}
                    requiredMessage={t('questions.answerRequired')}
                    onCancel={() => setAnsweringId(null)}
                    onSubmit={(text) => decide(() => questionsService.answer(question.id, text))}
                    errorMessageOf={(error) => errorMessageOf(error, t('common.loadFailed'))}
                  />
                )}
              </Fragment>
            ))}
          </div>
        )}
      </QueueBody>

      <Modal
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        title={t('questions.deleteTitle')}
        closeLabel={t('common.close')}
        footer={
          <>
            <Button
              variant="secondary"

              onClick={() => setDeleting(null)}
            >
              {t('common.cancel')}
            </Button>
            <Button
              variant="danger"

              isLoading={isDeleteBusy}
              onClick={() => void confirmDelete()}
            >
              {tc('actions.delete')}
            </Button>
          </>
        }
      >
        <p className="typo-body-s text-text-secondary">{t('questions.deleteHint')}</p>
      </Modal>
    </>
  )
}
