import { cn } from '@/utils'

export interface EventQuestionAnswer {
  text: string
  dateText: string
  badgeLabel: string
}

export interface EventQuestionCardProps {
  authorName: string
  dateText: string
  text: string
  freshLabel?: string | null
  answer?: EventQuestionAnswer | null
  className?: string
}

export function EventQuestionCard({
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
        'flex flex-col gap-3 rounded-lg bg-surface-raised p-5 shadow-elevation-1',
        className,
      )}
    >
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h4 className="text-base font-semibold text-ink-900">{authorName}</h4>
        <span className="text-xs text-ink-400">{dateText}</span>
        {freshLabel && (
          <span className="rounded-full bg-accent-subtle px-2 py-0.5 text-xs font-semibold text-ink-900">
            {freshLabel}
          </span>
        )}
      </div>
      <p className="text-sm leading-normal text-ink-600">{text}</p>
      {answer && (
        <div className="flex flex-col gap-2 border-l-4 border-brand pl-4">
          <span className="w-fit rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-on-brand">
            {answer.badgeLabel}
          </span>
          <p className="text-sm leading-normal text-ink-600">{answer.text}</p>
          <span className="text-xs text-ink-400">{answer.dateText}</span>
        </div>
      )}
    </article>
  )
}
