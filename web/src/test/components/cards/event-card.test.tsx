import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { EventCard, type EventCardProps } from '@/components'

const FULL: EventCardProps = {
  title: 'Майстер-клас з кераміки',
  href: '/events/42',
  category: 'Творчість',
  format: 'Офлайн',
  dateLabel: '12 травня, 10:00',
  locationLabel: 'Київ, вул. Хрещатик, 1',
  description: 'Ліпимо з глини разом',
  organizationName: 'Арт-студія',
  ratingLabel: '4,8',
  reviewsLabel: '(23 відгуки)',
}

const slot = (container: HTMLElement, name: string) =>
  container.querySelector(`[data-slot="${name}"]`)

describe('EventCard', () => {
  describe('grid layout (default)', () => {
    it('renders all parts with grid styles', () => {
      const { container } = render(<EventCard {...FULL} action={<button>Детальніше</button>} />)

      const root = container.querySelector('article')
      expect(root).toHaveAttribute('data-layout', 'grid')
      expect(root).toHaveClass('flex', 'flex-col', 'gap-4', 'p-4', 'rounded-lg', 'border-2')
      expect(slot(container, 'image')).toHaveClass('h-50', 'w-full', 'rounded-md')
      expect(slot(container, 'content')).toHaveClass('flex-col', 'gap-3', 'w-full')

      const heading = screen.getByRole('heading', { level: 3, name: FULL.title })
      expect(heading).toHaveClass('typo-h4', 'text-text-brand')

      expect(screen.getByText('Творчість')).toHaveClass('bg-bg-primary-subtle')
      expect(screen.getByText('Офлайн')).toHaveClass('bg-bg-muted')
      expect(slot(container, 'tags')?.querySelectorAll('[aria-hidden="true"]')).toHaveLength(0)

      expect(slot(container, 'meta')).toHaveClass('flex-col', 'gap-2')
      expect(screen.getByText(FULL.dateLabel)).toHaveClass('typo-body-s', 'text-text-secondary')
      expect(screen.getByText(FULL.locationLabel!)).toBeInTheDocument()
      expect(screen.getByText(FULL.organizationName!)).toBeInTheDocument()
      expect(screen.queryByText(FULL.description!)).not.toBeInTheDocument()

      expect(screen.getByText('4,8')).toHaveClass('typo-label-m', 'text-text-primary')
      expect(screen.getByText('(23 відгуки)')).toHaveClass('typo-body-s', 'text-text-muted')
      expect(slot(container, 'footer')).toHaveClass('justify-between', 'w-full')
      expect(screen.getByRole('button', { name: 'Детальніше' })).toBeInTheDocument()
    })
  })

  describe('list layout', () => {
    it('renders a row with description and a horizontal meta row', () => {
      const { container } = render(<EventCard {...FULL} layout="list" />)

      const root = container.querySelector('article')
      expect(root).toHaveClass('flex', 'items-start', 'gap-6', 'p-4', 'rounded-lg')
      expect(root).not.toHaveClass('flex-col')
      expect(slot(container, 'image')).toHaveClass('w-70', 'h-47.5', 'shrink-0', 'rounded-md')
      expect(slot(container, 'content')).toHaveClass('flex-1', 'min-w-0', 'gap-3')

      expect(screen.getByRole('heading', { name: FULL.title })).toHaveClass(
        'typo-h3',
        'text-text-brand',
      )
      expect(slot(container, 'meta')).toHaveClass('flex-row', 'gap-6')
      expect(slot(container, 'tags')).toBeInTheDocument()
      expect(screen.getByText(FULL.description!)).toHaveClass('typo-body-m', 'text-text-secondary')
      expect(screen.getByText(FULL.organizationName!)).toBeInTheDocument()
      expect(slot(container, 'footer')).toBeInTheDocument()
    })
  })

  describe('compact layout', () => {
    it('renders only image, title and date', () => {
      const { container } = render(
        <EventCard {...FULL} layout="compact" action={<button>Детальніше</button>} />,
      )

      const root = container.querySelector('article')
      expect(root).toHaveClass('flex', 'items-center', 'gap-4', 'p-3', 'rounded-md')
      expect(slot(container, 'image')).toHaveClass('size-22', 'shrink-0', 'rounded-md')
      expect(slot(container, 'image')?.firstElementChild).toHaveClass('aspect-square')
      expect(slot(container, 'content')).toHaveClass('flex-1', 'min-w-0', 'gap-1')

      expect(screen.getByRole('heading', { name: FULL.title })).toHaveClass(
        'typo-label-m',
        'text-text-primary',
      )
      expect(screen.getByText(FULL.dateLabel)).toBeInTheDocument()

      expect(slot(container, 'tags')).not.toBeInTheDocument()
      expect(screen.queryByText(FULL.locationLabel!)).not.toBeInTheDocument()
      expect(screen.queryByText(FULL.description!)).not.toBeInTheDocument()
      expect(screen.queryByText(FULL.organizationName!)).not.toBeInTheDocument()
      expect(slot(container, 'footer')).not.toBeInTheDocument()
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
      expect(slot(container, 'meta')?.querySelectorAll('svg')).toHaveLength(1)
    })
  })

  it('omits rows for absent optional fields', () => {
    const { container } = render(
      <EventCard layout="list" title={FULL.title} href={FULL.href} dateLabel={FULL.dateLabel} />,
    )

    expect(slot(container, 'tags')).not.toBeInTheDocument()
    expect(slot(container, 'organization')).not.toBeInTheDocument()
    expect(slot(container, 'footer')).not.toBeInTheDocument()
    expect(container.querySelector('p')).not.toBeInTheDocument()
    expect(slot(container, 'meta')?.children).toHaveLength(1)
  })

  it('renders the footer with only an action and no rating row', () => {
    const { container } = render(
      <EventCard title="A" href="/a" dateLabel="d" action={<button>Go</button>} />,
    )

    expect(slot(container, 'rating-summary')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Go' })).toBeInTheDocument()
  })

  describe('image', () => {
    it('renders an <img> with alt when imageUrl is given', () => {
      render(<EventCard {...FULL} imageUrl="/banner.jpg" imageAlt="Діти ліплять" />)

      const img = screen.getByRole('img', { name: 'Діти ліплять' })
      expect(img.tagName).toBe('IMG')
      expect(img).toHaveAttribute('src', '/banner.jpg')
      expect(img).toHaveClass('object-cover')
    })

    it('renders a decorative placeholder without imageUrl', () => {
      const { container } = render(<EventCard {...FULL} />)

      expect(container.querySelector('img')).not.toBeInTheDocument()
      expect(slot(container, 'image')?.firstElementChild).toHaveAttribute('aria-hidden', 'true')
      expect(screen.queryByRole('img')).not.toBeInTheDocument()
    })
  })

  describe('link', () => {
    it('makes the title a stretched link to href', () => {
      render(<EventCard {...FULL} />)

      const link = within(screen.getByRole('heading', { name: FULL.title })).getByRole('link', {
        name: FULL.title,
      })
      expect(link).toHaveAttribute('href', '/events/42')
      expect(link).toHaveClass('after:absolute', 'after:inset-0')
      expect(link.closest('article')).toHaveClass('relative')
      expect(screen.getAllByRole('link')).toHaveLength(1)
    })

    it('keeps the action outside the link and clickable on its own', async () => {
      const user = userEvent.setup()
      const onAction = jest.fn()
      const onLinkClick = jest.fn((event: MouseEvent) => event.preventDefault())
      render(<EventCard {...FULL} action={<button onClick={onAction}>Детальніше</button>} />)

      const link = screen.getByRole('link', { name: FULL.title })
      link.addEventListener('click', onLinkClick)
      const button = screen.getByRole('button', { name: 'Детальніше' })

      expect(link).not.toContainElement(button)
      expect(button.parentElement).toHaveClass('relative', 'z-10')

      await user.tab()
      expect(link).toHaveFocus()
      await user.tab()
      expect(button).toHaveFocus()

      await user.click(button)
      expect(onAction).toHaveBeenCalledTimes(1)
      expect(onLinkClick).not.toHaveBeenCalled()
    })

    it('uses renderLink when provided', () => {
      render(
        <EventCard
          {...FULL}
          renderLink={({ href, className, children }) => (
            <a href={`/uk${href}`} className={className} data-router="yes">
              {children}
            </a>
          )}
        />,
      )

      const link = screen.getByRole('link', { name: FULL.title })
      expect(link).toHaveAttribute('href', '/uk/events/42')
      expect(link).toHaveAttribute('data-router', 'yes')
      expect(link).toHaveClass('after:absolute')
    })

    it('renders the title with the heading level from titleAs', () => {
      render(<EventCard {...FULL} titleAs="h2" />)

      expect(screen.getByRole('heading', { level: 2, name: FULL.title })).toBeInTheDocument()
    })
  })

  it('applies hover and focus-within styles with reduced-motion support', () => {
    const { container } = render(<EventCard {...FULL} />)

    expect(container.querySelector('article')).toHaveClass(
      'border-border-subtle',
      'hover:border-border-accent',
      'hover:shadow-elevation-2',
      'focus-within:border-border-accent',
      'focus-within:shadow-elevation-2',
      'duration-150',
      'motion-reduce:transition-none',
    )
  })

  it('draws lucide icons with stroke 2, hidden from assistive tech', () => {
    const { container } = render(<EventCard {...FULL} />)

    const svgs = container.querySelectorAll('svg')
    // placeholder image icon + calendar + map-pin + building + star
    expect(svgs).toHaveLength(5)
    svgs.forEach((svg) => {
      expect(svg).toHaveAttribute('aria-hidden', 'true')
      expect(svg).toHaveAttribute('stroke-width', '2')
      expect(svg).toHaveAttribute('viewBox', '0 0 24 24')
    })
  })
})
