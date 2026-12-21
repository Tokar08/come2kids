import { Bell } from 'lucide-react'
import { Button } from '@/components/ui'
import { cn } from '@/utils'

export interface FollowButtonProps {
  following: boolean
  onToggle: () => void
  followLabel: string
  unfollowLabel: string
  isLoading?: boolean
  fullWidth?: boolean
  linkStyle?: boolean
  className?: string
}

export function FollowButton({
  following,
  onToggle,
  followLabel,
  unfollowLabel,
  isLoading = false,
  fullWidth = false,
  linkStyle = false,
  className,
}: FollowButtonProps) {
  const label = following ? unfollowLabel : followLabel
  if (linkStyle) {
    return (
      <button
        type="button"
        aria-pressed={following}
        disabled={isLoading}
        onClick={onToggle}
        className={cn(
          'mx-auto inline-flex w-fit items-center justify-center gap-2 rounded-full text-base font-semibold leading-none text-brand transition-colors hover:text-brand-hover focus-visible:shadow-focus-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:text-ink-400',
          className,
        )}
      >
        <Bell
          size={16}
          strokeWidth={2}
          aria-hidden="true"
          className="shrink-0 -translate-y-[0.5px]"
        />
        {label}
      </button>
    )
  }
  return (
    <Button
      variant={following ? 'brand' : 'secondary'}
      size="m"
      fullWidth={fullWidth}
      isLoading={isLoading}
      aria-pressed={following}
      onClick={onToggle}
      className={cn('!text-base', className)}
    >
      <span className="inline-flex w-full items-center justify-center gap-2 leading-none align-middle">
        <Bell
          size={16}
          strokeWidth={2}
          aria-hidden="true"
          className="shrink-0 -translate-y-[0.5px]"
        />
        {label}
      </span>
    </Button>
  )
}
