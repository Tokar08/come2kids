import { Fragment, useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { AnswerForm, Badge, Button, Modal, QuestionCard, relativeTime } from '@/components'
import { useAsyncData } from '@/hooks/use-async-data'
import { PageHeading } from '@/layouts/cabinet-layout'
import { moderationService, questionsService } from '@/services'
import type { Question } from '@/types'

import { useDecision } from './moderation-decision'
import { BlockUserModal } from './moderation-dialogs'
import { QueueBody } from './moderation-queue'
import { errorMessageOf, fullName } from './moderation-utils'

/** S5.05 «Питання до платформи»: answer, hide, delete, block the author. */
export function ModerationQuestionsPage() {
  const { t, i18n } = useTranslation('moderation')
  const tc = useTranslation('common').t
  const [page, setPage] = useState(1)
  const [answeringId, setAnsweringId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState<Question | null>(null)
  const [isDeletingBusy, setIsDeletingBusy] = useState(false)
  const [blockUser, setBlockUser] = useState<{ id: number; name: string } | null>(null)

  const query = useAsyncData(() => moderationService.questions({ page }), [page])

  const { reload } = query
  const finish = useCallback(() => {
    setAnsweringId(null)
    setDeleting(null)
    setBlockUser(null)
    reload()
  }, [reload])
  const decide = useDecision(finish)

  const when = (iso: string) => relativeTime(iso, i18n.language)
  const roleLabel = (role: Question['author']['platform_role']) =>
    role === 'moderator' ? t('questions.moderatorBadge') : t('questions.organizerBadge')

  const confirmDelete = async () => {
    if (!deleting) return
    setIsDeletingBusy(true)
    await decide(() => questionsService.remove(deleting.id), { toastErrors: true })
    setIsDeletingBusy(false)
  }

  return (
    <>
      <PageHeading eyebrow={t('panel.pageEyebrow')} title={t('questions.title')} />

      <QueueBody
        query={query}
        emptyTitle={t('questions.emptyTitle')}
        emptyText={t('questions.empty')}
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
                  time={when(question.created_at)}
                  text={question.text}
                  status={question.is_hidden && <Badge>{t('questions.hidden')}</Badge>}
                  answers={question.answers.map((answer) => ({
                    id: answer.id,
                    authorName:
                      answer.author.platform_role === 'moderator'
                        ? t('questions.answerAuthor')
                        : fullName(answer.author),
                    roleLabel: roleLabel(answer.author.platform_role),
                    time: when(answer.created_at),
                    text: answer.text,
                  }))}
                  answerLabel={answeringId === question.id ? undefined : t('questions.answer')}
                  onAnswer={() => setAnsweringId(question.id)}
                  hideLabel={t('questions.hide')}
                  onHide={
                    question.is_hidden
                      ? undefined
                      : () =>
                          void decide(() => questionsService.hide(question.id), {
                            toastErrors: true,
                          })
                  }
                  deleteLabel={t('questions.delete')}
                  onDelete={() => setDeleting(question)}
                  extraActions={
                    question.author.platform_role !== 'moderator' && (
                      <button
                        type="button"
                        className="typo-label-m cursor-pointer rounded-sm text-text-danger hover:underline focus-visible:shadow-focus-ring focus-visible:outline-none"
                        onClick={() =>
                          setBlockUser({
                            id: question.author.id,
                            name: fullName(question.author),
                          })
                        }
                      >
                        {t('questions.blockAuthor')}
                      </button>
                    )
                  }
                />
                {answeringId === question.id && (
                  <AnswerForm
                    label={t('questions.answerLabel')}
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

              isLoading={isDeletingBusy}
              onClick={() => void confirmDelete()}
            >
              {tc('actions.delete')}
            </Button>
          </>
        }
      >
        <p className="typo-body-s text-text-secondary">{t('questions.deleteHint')}</p>
      </Modal>

      <BlockUserModal
        user={blockUser}
        onClose={() => setBlockUser(null)}
        onConfirm={(userId, reason) => decide(() => moderationService.blockUser(userId, reason))}
      />
    </>
  )
}
