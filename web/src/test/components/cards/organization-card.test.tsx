import { render, screen } from '@testing-library/react'

import { OrganizationCard, type OrganizationCardProps } from '@/components'

const FULL: OrganizationCardProps = {
  name: 'Арт-студія «Глина»',
  href: '/organizations/7',
  cityLabel: 'Львів',
  description: 'Творчі заняття для дітей 5–12 років',
  ratingLabel: '4,9',
  reviewsLabel: '(41 відгук)',
  eventsLabel: '8 подій',
}

const slot = (container: HTMLElement, name: string) =>
  container.querySelector(`[data-slot="${name}"]`)

describe('OrganizationCard', () => {
  it('renders all parts with spec styles', () => {
    const { container } = render(<OrganizationCard {...FULL} />)

    expect(container.querySelector('article')).toHaveClass(
      'relative',
      'flex',
      'flex-col',
      'gap-4',
      'p-6',
      'rounded-lg',
      'border-2',
      'border-border-subtle',
      'hover:border-border-accent',
      'hover:shadow-elevation-2',
      'focus-within:shadow-elevation-2',
    )
    expect(slot(container, 'head')).toHaveClass('flex', 'items-center', 'gap-4')
    expect(slot(container, 'logo')).toHaveClass('size-18', 'rounded-md', 'shrink-0')

    expect(screen.getByRole('heading', { level: 3, name: FULL.name })).toHaveClass(
      'typo-h4',
      'text-text-brand',
    )
    expect(screen.getByText('Львів')).toHaveClass('typo-body-s', 'text-text-secondary')
    expect(screen.getByText(FULL.description!)).toHaveClass('typo-body-s', 'text-text-secondary')
    expect(screen.getByText('4,9')).toHaveClass('typo-label-m')
    expect(screen.getByText('(41 відгук)')).toHaveClass('text-text-muted')
    expect(screen.getByText('8 подій')).toHaveClass('typo-body-s', 'text-text-secondary')
    expect(slot(container, 'footer')).toHaveClass('justify-between')
  })

  it('makes the name a stretched link to href', () => {
    render(<OrganizationCard {...FULL} />)

    const link = screen.getByRole('link', { name: FULL.name })
    expect(link).toHaveAttribute('href', '/organizations/7')
    expect(link).toHaveClass('after:absolute', 'after:inset-0')
  })

  it('renders the logo <img> with alt when logoUrl is given', () => {
    render(<OrganizationCard {...FULL} logoUrl="/logo.png" logoAlt="Логотип студії" />)

    const img = screen.getByRole('img', { name: 'Логотип студії' })
    expect(img).toHaveAttribute('src', '/logo.png')
    expect(img).toHaveClass('object-cover')
  })

  it('renders a decorative 1:1 placeholder without logoUrl', () => {
    const { container } = render(<OrganizationCard {...FULL} />)

    const placeholder = slot(container, 'logo')?.firstElementChild
    expect(placeholder).toHaveAttribute('aria-hidden', 'true')
    expect(placeholder).toHaveClass('aspect-square')
    expect(container.querySelector('img')).not.toBeInTheDocument()
  })

  it('omits absent optional parts', () => {
    const { container } = render(<OrganizationCard name="Студія" href="/o/1" />)

    expect(container.querySelector('p')).not.toBeInTheDocument()
    expect(slot(container, 'footer')).not.toBeInTheDocument()
    // only the placeholder icon remains
    expect(container.querySelectorAll('svg')).toHaveLength(1)
  })
})
