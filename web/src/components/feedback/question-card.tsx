import type { ReactNode } from 'react'
import { EyeOff, Trash2 } from 'lucide-react'

import { Badge, IconButton } from '@/components/ui'
import { cn } from '@/utils'

import { initialsOf } from './relative-time'

export interface QuestionPerson {
  firstName: string | null
  lastName: string | null
}

export interface QuestionAnswerView {
  id: number
  /** Shown name, e.g. «Come2Kids» for a moderator or the organization name. */
  authorName: string
  roleLabel: string
  time: string
  text: string
}

export interface QuestionCardProps {
  author: QuestionPerson
  time: string
  text: string
  answers?: readonly QuestionAnswerView[]
  /** «Відповісти» link; hidden when undefined. */
  answerLabel?: string
  onAnswer?: () => void
  /** Moderation icon buttons (eye-off, trash); hidden when their handlers are undefined. */
  hideLabel?: string
  onHide?: () => void
  deleteLabel?: string
  onDelete?: () => void
  /** Badge next to the author, e.g. «Приховано». */
  status?: ReactNode
  /** Extra footer content next to the answer link (e.g. «Заблокувати автора»). */
  extraActions?: ReactNode
  className?: string
}

/** Figma QuestionItem (518:561): avatar, author, relative time, text, answers, actions. */
export function QuestionCard({
  author,
  time,
  text,
  answers = [],
  answerLabel,
  onAnswer,
  hideLabel,
  onHide,
  deleteLabel,
  onDelete,
  status,
  extraActions,
  className,
}: QuestionCardProps) {
  const name = [author.firstName, author.lastName].filter(Boolean).join(' ') || '—'

  return (
    <article
      className={cn(
        'flex flex-col gap-4 rounded-lg border-2 border-border-subtle bg-bg-page p-6',
        className,
      )}
    >
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="typo-label-m inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-bg-accent-subtle text-text-brand"
          >
            {initialsOf(author.firstName, author.lastName)}
          </span>
          <div className="flex flex-col">
            <span className="typo-label-m text-text-primary">{name}</span>
            <span className="typo-caption text-text-muted">{time}</span>
          </div>
          {status}
        </div>
        {(onHide || onDelete) && (
          <div className="flex gap-1">
            {onHide && hideLabel && (
              <IconButton
                icon={EyeOff}
                aria-label={hideLabel}
                variant="ghost"
                size="s"
                onClick={onHide}
              />
            )}
            {onDelete && deleteLabel && (
              <IconButton
                icon={Trash2}
                aria-label={deleteLabel}
                variant="ghost"
                size="s"
                onClick={onDelete}
              />
            )}
          </div>
        )}
      </header>

      <p className="typo-body-m break-words text-text-primary">{text}</p>

      {answers.map((answer) => (
        <div key={answer.id} className="flex gap-4">
          <span aria-hidden="true" className="w-0.75 shrink-0 rounded-xs bg-bg-accent" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="typo-label-m text-text-brand">{answer.authorName}</span>
              <Badge tone="brand">{answer.roleLabel}</Badge>
              <span className="typo-caption text-text-muted">{answer.time}</span>
            </div>
            <p className="typo-body-m break-words text-text-secondary">{answer.text}</p>
          </div>
        </div>
      ))}

      {((answerLabel && onAnswer) || extraActions) && (
        <div className="flex flex-wrap items-center gap-6">
          {answerLabel && onAnswer && (
            <button
              type="button"
              className="typo-label-m cursor-pointer self-start rounded-sm text-text-brand hover:underline focus-visible:shadow-focus-ring focus-visible:outline-none"
              onClick={onAnswer}
            >
              {answerLabel}
            </button>
          )}
          {extraActions}
        </div>
      )}
    </article>
  )
}
