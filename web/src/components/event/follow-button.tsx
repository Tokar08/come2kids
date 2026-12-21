import { Bell } from 'lucide-react'
import { Button } from '@/components/ui'

export interface FollowButtonProps {
  following: boolean
  onToggle: () => void
  followLabel: string
  unfollowLabel: string
  isLoading?: boolean
  fullWidth?: boolean
  className?: string
}

export function FollowButton({
  following,
  onToggle,
  followLabel,
  unfollowLabel,
  isLoading = false,
  fullWidth = false,
  className,
}: FollowButtonProps) {
  return (
    <Button
      variant={following ? 'secondary' : 'brand'}
      size="m"
      fullWidth={fullWidth}
      isLoading={isLoading}
      aria-pressed={following}
      onClick={onToggle}
      className={className}
    >
      {following ? unfollowLabel : followLabel}
      <Bell size={16} strokeWidth={2} aria-hidden="true" />
    </Button>
  )
}
