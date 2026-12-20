import { render, screen } from '@testing-library/react'

import { Button, EmptyState } from '@/components'

const icon = <svg data-testid="empty-icon" />

describe('EmptyState', () => {
  it('renders the title as h2 by default with H4 typography and layout classes', () => {
    const { container } = render(<EmptyState icon={icon} title="No tickets" />)

    const heading = screen.getByRole('heading', { level: 2, name: 'No tickets' })
    expect(heading).toHaveClass('typo-h4', 'text-text-primary')
    expect(container.firstElementChild).toHaveClass(
      'flex',
      'w-full',
      'max-w-120',
      'flex-col',
      'items-center',
      'gap-4',
      'py-6',
      'text-center',
    )
  })

  it.each([
    ['h3', 3],
    ['h4', 4],
  ] as const)('renders the title as %s when titleAs is set', (titleAs, level) => {
    render(<EmptyState icon={icon} title="No orders" titleAs={titleAs} />)

    expect(screen.getByRole('heading', { level, name: 'No orders' })).toBeInTheDocument()
  })

  it('renders the icon in an 80px accent circle with a hidden 36px brand slot', () => {
    render(<EmptyState icon={icon} title="Empty" />)

    const slot = screen.getByTestId('empty-icon').parentElement
    expect(slot).toHaveAttribute('aria-hidden', 'true')
    expect(slot).toHaveClass('size-9', 'text-icon-brand', '[&>svg]:size-full')
    expect(slot?.parentElement).toHaveClass('size-20', 'rounded-full', 'bg-bg-accent-subtle')
  })

  it('renders description and action when provided', () => {
    render(
      <EmptyState
        icon={icon}
        title="Empty"
        description="Nothing here yet"
        action={<Button>Browse events</Button>}
      />,
    )

    expect(screen.getByText('Nothing here yet')).toHaveClass(
      'typo-body-m',
      'text-text-muted',
      'max-w-100',
    )
    expect(screen.getByRole('button', { name: 'Browse events' })).toBeInTheDocument()
  })

  it('does not render description or action wrappers when omitted', () => {
    const { container } = render(<EmptyState icon={icon} title="Empty" />)

    expect(container.querySelector('p')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
    // icon circle + heading only
    expect(container.firstElementChild?.children).toHaveLength(2)
  })

  it('renders falsy-but-present description and action such as 0', () => {
    const { container } = render(
      <EmptyState icon={icon} title="Empty" description={0} action={0} />,
    )

    expect(container.querySelector('p')).toHaveTextContent('0')
    expect(container.firstElementChild?.children).toHaveLength(4)
  })

  it('does not render description or action passed as null', () => {
    const { container } = render(
      <EmptyState icon={icon} title="Empty" description={null} action={null} />,
    )

    expect(container.querySelector('p')).toBeNull()
    expect(container.firstElementChild?.children).toHaveLength(2)
  })

  it('does not render description or action passed as false or an empty string', () => {
    const { container } = render(
      <EmptyState icon={icon} title="Empty" description="" action={false} />,
    )

    expect(container.querySelector('p')).toBeNull()
    expect(container.firstElementChild?.children).toHaveLength(2)
  })
})
