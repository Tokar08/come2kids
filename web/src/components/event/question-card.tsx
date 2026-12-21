import { Star } from 'lucide-react'
import { cn } from '@/utils'

export interface EventQuestionAnswer {
  authorName: string
  text: string
  dateText: string
  badgeLabel: string
}

export interface EventQuestionCardProps {
  initials: string
  authorName: string
  dateText: string
  text: string
  freshLabel?: string | null
  answer?: EventQuestionAnswer | null
  className?: string
}

export function EventQuestionCard({
  initials,
  authorName,
  dateText,
  text,
  freshLabel,
  answer,
  className,
}: EventQuestionCardProps) {
  return (
    <article
      className={cn(
        'flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface-raised p-5',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-subtle text-sm font-bold text-brand"
        >
          {initials}
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h4 className="text-base font-semibold text-ink-900">{authorName}</h4>
          <span className="text-xs text-ink-400">
            {dateText}
            {freshLabel && (
              <span className="ml-2 rounded-full bg-accent-subtle px-2 py-0.5 text-xs font-semibold text-ink-900">
                {freshLabel}
              </span>
            )}
          </span>
        </div>
      </div>
      <p className="text-sm leading-normal text-ink-600">{text}</p>
      {answer && (
        <div className="flex flex-col gap-2 border-l-4 border-brand pl-4">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-brand">{answer.authorName}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-subtle px-2 py-0.5 text-xs font-semibold text-brand">
              <Star size={12} strokeWidth={2} aria-hidden="true" />
              {answer.badgeLabel}
            </span>
            <span className="text-xs text-ink-400">·</span>
            <span className="text-xs text-ink-400">{answer.dateText}</span>
          </span>
          <p className="text-sm leading-normal text-ink-600">{answer.text}</p>
        </div>
      )}
    </article>
  )
}
