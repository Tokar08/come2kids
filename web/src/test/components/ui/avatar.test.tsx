import { render, screen } from '@testing-library/react'

import { Avatar, type AvatarSize } from '@/components'

describe('Avatar', () => {
  it.each<[AvatarSize, string, string, string]>([
    ['l', 'size-16', 'typo-label-l', 'size-8'],
    ['m', 'size-10', 'typo-label-m', 'size-5'],
    ['s', 'size-8', 'typo-label-s', 'size-4'],
  ])('size %s uses box %s, text %s, icon %s', (size, box, text, icon) => {
    const { rerender } = render(<Avatar size={size} initials="ОК" label="Олена Коваль" />)

    const avatar = screen.getByRole('img', { name: 'Олена Коваль' })
    expect(avatar).toHaveClass(box, 'rounded-full', 'bg-bg-accent-subtle', 'text-text-brand')
    expect(screen.getByText('ОК')).toHaveClass(text)

    rerender(<Avatar size={size} label="Олена Коваль" />)
    expect(avatar.querySelector('svg')?.parentElement).toHaveClass(icon)
  })

  it('defaults to size m', () => {
    render(<Avatar initials="ОК" label="Олена Коваль" />)

    expect(screen.getByRole('img', { name: 'Олена Коваль' })).toHaveClass('size-10')
  })

  it('renders initials instead of an icon when given', () => {
    render(<Avatar initials="ОК" label="Олена Коваль" />)

    const avatar = screen.getByRole('img', { name: 'Олена Коваль' })
    expect(avatar).toHaveTextContent('ОК')
    expect(avatar.querySelector('svg')).toBeNull()
  })

  it('renders the default user icon without initials', () => {
    render(<Avatar label="Гість" />)

    const icon = screen.getByRole('img', { name: 'Гість' }).querySelector('svg')
    expect(icon).toBeInTheDocument()
    expect(icon).toHaveAttribute('stroke-width', '2')
  })

  it('renders a custom icon', () => {
    render(<Avatar icon={<svg data-testid="custom-icon" />} label="Організація" />)

    expect(screen.getByTestId('custom-icon')).toBeInTheDocument()
  })

  it('is hidden from assistive tech without a label', () => {
    const { container } = render(<Avatar initials="ОК" />)

    const avatar = container.firstElementChild
    expect(avatar).toHaveAttribute('aria-hidden', 'true')
    expect(avatar).not.toHaveAttribute('role')
    expect(screen.queryByRole('img')).toBeNull()
  })
})
