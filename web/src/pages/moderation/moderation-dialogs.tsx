import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Alert, Button, Modal, Textarea } from '@/components'
import { ApiRequestError } from '@/services'

import { reasonErrorOf } from './moderation-utils'

const REASON_MAX = 2000

export interface ReasonModalProps {
  isOpen: boolean
  title: string
  hint?: string
  confirmLabel: string
  /** When false an empty reason is sent (e.g. unblock, accept). */
  required?: boolean
  /** Error for an empty required reason; defaults to «Вкажіть причину». */
  requiredMessage?: string
  onClose: () => void
  /** Performs the request; a rejected promise keeps the modal open with the error. */
  onConfirm: (reason: string) => Promise<unknown>
}

/**
 * O / S5 «Відхилити — Причина» (563:17598) and its 422 state (563:17665): reason textarea
 * with a 0 / 2000 counter, danger confirm button.
 */
export function ReasonModal(props: ReasonModalProps) {
  // Remount per opening so the reason and error never leak between decisions.
  return props.isOpen ? <ReasonModalBody {...props} /> : null
}

function ReasonModalBody({
  title,
  hint,
  confirmLabel,
  required = true,
  requiredMessage,
  onClose,
  onConfirm,
}: ReasonModalProps) {
  const { t } = useTranslation('moderation')
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string>()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submit = async () => {
    const trimmed = reason.trim()
    if (required && !trimmed) {
      setError(requiredMessage ?? t('reason.required'))
      return
    }
    if (trimmed.length > REASON_MAX) {
      setError(t('reason.tooLong'))
      return
    }
    setIsSubmitting(true)
    try {
      await onConfirm(trimmed)
    } catch (requestError) {
      setError(reasonErrorOf(requestError) ?? t('common.loadFailed'))
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={title}
      closeLabel={t('common.close')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button
            variant="danger"

            isLoading={isSubmitting}
            onClick={() => void submit()}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {hint && <p className="typo-body-s text-text-secondary">{hint}</p>}
      <Textarea
        data-autofocus
        label={t('reason.label')}
        value={reason}
        maxLength={REASON_MAX}
        showCount
        error={error}
        onChange={(event) => {
          setReason(event.target.value)
          if (error) setError(undefined)
        }}
      />
    </Modal>
  )
}

export interface BlockUserModalProps {
  /** User to block; the modal is closed when null. */
  user: { id: number; name: string } | null
  onClose: () => void
  onConfirm: (userId: number, reason: string) => Promise<unknown>
}

/**
 * O / S5 «Заблокувати користувача» (563:17719). A `CANNOT_BLOCK_MODERATOR` 422 switches it to
 * «Модератор (422)» (563:17793): the form is replaced by a danger Alert.
 */
export function BlockUserModal({ user, onClose, onConfirm }: BlockUserModalProps) {
  return user ? <BlockUserModalBody user={user} onClose={onClose} onConfirm={onConfirm} /> : null
}

function BlockUserModalBody({
  user,
  onClose,
  onConfirm,
}: BlockUserModalProps & { user: { id: number; name: string } }) {
  const { t } = useTranslation('moderation')
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string>()
  const [isModerator, setIsModerator] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submit = async () => {
    const trimmed = reason.trim()
    if (!trimmed) {
      setError(t('reason.required'))
      return
    }
    setIsSubmitting(true)
    try {
      await onConfirm(user.id, trimmed)
    } catch (requestError) {
      setIsSubmitting(false)
      if (
        requestError instanceof ApiRequestError &&
        requestError.code === 'CANNOT_BLOCK_MODERATOR'
      ) {
        setIsModerator(true)
        return
      }
      setError(reasonErrorOf(requestError) ?? t('common.loadFailed'))
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={t('block.title')}
      closeLabel={t('common.close')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {isModerator ? t('common.close') : t('common.cancel')}
          </Button>
          <Button
            variant="danger"

            disabled={isModerator}
            isLoading={isSubmitting}
            onClick={() => void submit()}
          >
            {t('block.confirm')}
          </Button>
        </>
      }
    >
      {isModerator ? (
        <Alert tone="danger" title={t('block.cannotTitle')}>
          {t('block.cannotModerator')}
        </Alert>
      ) : (
        <>
          <p className="typo-body-s text-text-secondary">{t('block.hint', { name: user.name })}</p>
          <Textarea
            data-autofocus
            label={t('reason.label')}
            value={reason}
            maxLength={REASON_MAX}
            showCount
            error={error}
            onChange={(event) => {
              setReason(event.target.value)
              if (error) setError(undefined)
            }}
          />
        </>
      )}
    </Modal>
  )
}
