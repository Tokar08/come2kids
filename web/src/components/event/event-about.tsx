import { Clock } from 'lucide-react'
import { cn } from '@/utils'

export interface EventAboutProps {
  title: string
  paragraphs: string[]
  durationLabel?: string | null
  durationText?: string | null
  className?: string
}

export function EventAbout({
  title,
  paragraphs,
  durationLabel,
  durationText,
  className,
}: EventAboutProps) {
  return (
    <section className={cn('flex flex-col gap-4', className)}>
      <h2 className="typo-h3 text-ink-900">{title}</h2>
      <div className="flex flex-col gap-3 text-base leading-normal text-ink-600">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      {durationLabel && durationText && (
        <p className="inline-flex items-center gap-2 text-sm text-ink-600">
          <Clock size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
          <span className="font-semibold text-ink-900">{durationLabel}:</span>
          {durationText}
        </p>
      )}
    </section>
  )
}
