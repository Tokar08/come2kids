import { useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { Star } from 'lucide-react'
import { cn } from '@/utils'

export interface RatingStarsProps {
  value: number
  label: string
  size?: number
  interactive?: boolean
  onChange?: (value: number) => void
  optionLabel?: (star: number) => string
  className?: string
}

const STARS = [1, 2, 3, 4, 5]

export function RatingStars({
  value,
  label,
  size = 16,
  interactive = false,
  onChange,
  optionLabel,
  className,
}: RatingStarsProps) {
  const refs = useRef<Record<number, HTMLButtonElement | null>>({})

  function move(next: number) {
    const clamped = Math.min(5, Math.max(1, next))
    onChange?.(clamped)
    refs.current[clamped]?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = Number((event.target as HTMLElement).getAttribute('data-star')) || value || 1
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault()
      move(current + 1)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault()
      move(current - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      move(1)
    } else if (event.key === 'End') {
      event.preventDefault()
      move(5)
    }
  }

  if (interactive) {
    return (
      <div
        role="radiogroup"
        aria-label={label}
        onKeyDown={handleKeyDown}
        className={cn('inline-flex items-center gap-1', className)}
      >
        {STARS.map((star) => (
          <button
            key={star}
            ref={(node) => {
              refs.current[star] = node
            }}
            type="button"
            role="radio"
            data-star={star}
            aria-checked={value === star}
            aria-label={optionLabel ? optionLabel(star) : `${star}`}
            tabIndex={value === star ? 0 : -1}
            onClick={() => onChange?.(star)}
            className="cursor-pointer rounded-full p-0.5 transition-colors focus-visible:shadow-focus-ring focus-visible:outline-none"
          >
            <Star
              size={size}
              strokeWidth={2}
              aria-hidden="true"
              className={star <= value ? 'text-accent' : 'text-ink-200'}
              fill={star <= value ? 'currentColor' : 'none'}
            />
          </button>
        ))}
      </div>
    )
  }

  const rounded = Math.round(value)
  return (
    <span
      role="img"
      aria-label={label}
      className={cn('inline-flex items-center gap-0.5', className)}
    >
      {STARS.map((star) => (
        <Star
          key={star}
          size={size}
          strokeWidth={2}
          aria-hidden="true"
          className={star <= rounded ? 'text-accent' : 'text-ink-200'}
          fill={star <= rounded ? 'currentColor' : 'none'}
        />
      ))}
    </span>
  )
}
