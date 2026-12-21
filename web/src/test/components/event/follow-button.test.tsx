import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FollowButton } from '@/components'

const baseProps = {
  following: false,
  followLabel: 'Стежити за подією',
  unfollowLabel: 'Ви стежите за подією',
}

describe('FollowButton', () => {
  it('renders the follow label with aria-pressed false', () => {
    render(<FollowButton {...baseProps} onToggle={jest.fn()} />)

    const button = screen.getByRole('button', { name: 'Стежити за подією' })
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(button).toHaveClass('border-border-accent')
  })

  it('renders the unfollow label with aria-pressed true when following', () => {
    render(<FollowButton {...baseProps} following onToggle={jest.fn()} />)

    const button = screen.getByRole('button', { name: 'Ви стежите за подією' })
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(button).toHaveClass('bg-bg-primary')
  })

  it('calls onToggle on click and exposes the busy state', async () => {
    const user = userEvent.setup()
    const onToggle = jest.fn()
    const { rerender } = render(<FollowButton {...baseProps} onToggle={onToggle} />)

    await user.click(screen.getByRole('button'))
    expect(onToggle).toHaveBeenCalledTimes(1)

    rerender(<FollowButton {...baseProps} isLoading onToggle={onToggle} />)
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('button')).toBeDisabled()
  })
})
