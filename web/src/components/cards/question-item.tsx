import type { ReactNode } from 'react'

import { Avatar, Badge } from '@/components/ui'
import { cn } from '@/utils'

export interface QuestionAnswer {
  authorName: string
  /** Role badge next to the answer author, e.g. "Організатор". */
  badgeLabel: string
  dateLabel: string
  text: string
}

/**
 * Props for `QuestionItem` (Figma 02 Components, "Question (Q&A)"). Not interactive.
 *
 * All text arrives ready to display (dates already formatted). `actions` holds
 * moderation controls (hide / delete icon buttons). `answerAction` (e.g. an
 * "Answer" link) is shown only while there is no `answer`.
 * Compute `authorInitials` with `getInitials` from `@/components`.
 */
export interface QuestionItemProps {
  authorName: string
  authorInitials: string
  dateLabel: string
  question: string
  actions?: ReactNode
  answer?: QuestionAnswer
  answerAction?: ReactNode
  className?: string
}

export function QuestionItem({
  authorName,
  authorInitials,
  dateLabel,
  question,
  actions,
  answer,
  answerAction,
  className,
}: QuestionItemProps) {
  return (
    <article
      className={cn(
        'flex flex-col gap-4 rounded-lg border-2 border-border-subtle bg-bg-page p-6',
        className,
      )}
    >
      <div data-slot="head" className="flex w-full items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar size="m" initials={authorInitials} />
          <div className="flex min-w-0 flex-col">
            <p className="typo-label-m text-text-primary">{authorName}</p>
            <p className="typo-caption text-text-muted">{dateLabel}</p>
          </div>
        </div>
        {actions && (
          <div data-slot="actions" className="flex shrink-0 items-center gap-1">
            {actions}
          </div>
        )}
      </div>

      <p className="typo-body-m text-text-primary">{question}</p>

      {answer ? (
        <div data-slot="answer" className="flex w-full gap-4">
          <span
            aria-hidden="true"
            data-slot="answer-bar"
            className="w-0.75 shrink-0 self-stretch rounded-[2px] bg-bg-accent"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <p className="typo-label-m text-text-brand">{answer.authorName}</p>
              <Badge tone="brand" dot>
                {answer.badgeLabel}
              </Badge>
              <p className="typo-caption text-text-muted">{answer.dateLabel}</p>
            </div>
            <p className="typo-body-m text-text-secondary">{answer.text}</p>
          </div>
        </div>
      ) : (
        answerAction && <div data-slot="answer-action">{answerAction}</div>
      )}
    </article>
  )
}
