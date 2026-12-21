import { useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { Star } from 'lucide-react'
import { cn } from '@/utils'

export interface RatingStarsProps {
  value: number
  label: string
  size?: number
  interactive?: boolean
  onChange?: (next: number) => void
  optionLabel?: (star: number) => string
  className?: string
}

const STAR_COUNT = 5

export function RatingStars({
  value,
  label,
  size = 20,
  interactive = false,
  onChange,
  optionLabel,
  className,
}: RatingStarsProps) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])

  if (!interactive) {
    const rounded = Math.round(value)
    return (
      <span
        role="img"
        aria-label={label}
        className={cn('inline-flex items-center gap-0.5', className)}
      >
        {Array.from({ length: STAR_COUNT }, (_, index) => (
          <Star
            key={index}
            size={size}
            strokeWidth={2}
            aria-hidden="true"
            fill={index < rounded ? 'currentColor' : 'none'}
            className={index < rounded ? 'text-ink-900' : 'text-ink-200'}
          />
        ))}
      </span>
    )
  }

  const activeStar = value >= 1 && value <= STAR_COUNT ? value : 1

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, star: number) {
    let next: number | null = null
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = Math.min(STAR_COUNT, star + 1)
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = Math.max(1, star - 1)
    if (event.key === 'Home') next = 1
    if (event.key === 'End') next = STAR_COUNT
    if (next === null) return
    event.preventDefault()
    onChange?.(next)
    buttonRefs.current[next - 1]?.focus()
  }

  return (
    <span
      role="radiogroup"
      aria-label={label}
      className={cn('inline-flex items-center gap-0.5', className)}
    >
      {Array.from({ length: STAR_COUNT }, (_, index) => {
        const star = index + 1
        const filled = star <= value
        return (
          <button
            key={star}
            ref={(node) => {
              buttonRefs.current[index] = node
            }}
            type="button"
            role="radio"
            aria-checked={star === value}
            aria-label={optionLabel ? optionLabel(star) : `${star}`}
            tabIndex={star === activeStar ? 0 : -1}
            onClick={() => onChange?.(star)}
            onKeyDown={(event) => handleKeyDown(event, star)}
            className={cn(
              'cursor-pointer rounded-full transition-colors focus-visible:shadow-focus-ring focus-visible:outline-none',
              filled ? 'text-ink-900' : 'text-ink-200 hover:text-ink-400',
            )}
          >
            <Star
              size={size}
              strokeWidth={2}
              aria-hidden="true"
              fill={filled ? 'currentColor' : 'none'}
            />
          </button>
        )
      })}
    </span>
  )
}
