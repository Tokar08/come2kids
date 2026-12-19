import { render, screen } from '@testing-library/react'

import { ImagePlaceholder } from '@/components'

describe('ImagePlaceholder', () => {
  it('defaults to the card ratio with base classes and is hidden without a label', () => {
    const { container } = render(<ImagePlaceholder />)
    const el = container.firstElementChild

    expect(el).toHaveAttribute('aria-hidden', 'true')
    expect(el).not.toHaveAttribute('role')
    expect(el).toHaveClass(
      'flex',
      'w-full',
      'items-center',
      'justify-center',
      'overflow-hidden',
      'rounded-md',
      'bg-bg-primary-subtle',
      'text-icon-brand',
      'aspect-[505/151]',
    )
    expect(el?.querySelector('svg')).toHaveClass('size-12')
  })

  it.each([
    ['card', 'aspect-[505/151]', 'size-12'],
    ['16:9', 'aspect-video', 'size-12'],
    ['1:1', 'aspect-square', 'size-10'],
    ['cover', 'aspect-[15/4]', 'size-12'],
  ] as const)('ratio %s uses %s and icon %s', (ratio, aspect, icon) => {
    const { container } = render(<ImagePlaceholder ratio={ratio} />)
    const el = container.firstElementChild

    expect(el).toHaveClass(aspect)
    expect(el?.querySelector('svg')).toHaveClass(icon)
  })

  it('exposes role="img" with the label as accessible name', () => {
    render(<ImagePlaceholder label="Event cover" />)

    const img = screen.getByRole('img', { name: 'Event cover' })
    expect(img).not.toHaveAttribute('aria-hidden')
  })

  it('renders the lucide "image" icon path data with stroke 2 and currentColor', () => {
    const { container } = render(<ImagePlaceholder />)
    const svg = container.querySelector('svg')

    expect(svg).toHaveAttribute('viewBox', '0 0 24 24')
    expect(svg).toHaveAttribute('stroke', 'currentColor')
    expect(svg).toHaveAttribute('stroke-width', '2')
    expect(svg).toHaveAttribute('aria-hidden', 'true')

    const rect = svg?.querySelector('rect')
    expect(rect).toHaveAttribute('width', '18')
    expect(rect).toHaveAttribute('height', '18')
    expect(rect).toHaveAttribute('x', '3')
    expect(rect).toHaveAttribute('y', '3')
    expect(rect).toHaveAttribute('rx', '2')
    expect(rect).toHaveAttribute('ry', '2')

    const circle = svg?.querySelector('circle')
    expect(circle).toHaveAttribute('cx', '9')
    expect(circle).toHaveAttribute('cy', '9')
    expect(circle).toHaveAttribute('r', '2')

    expect(svg?.querySelector('path')).toHaveAttribute(
      'd',
      'm21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21',
    )
  })

  it('ignores untyped role/aria props so label is the only way to name it', () => {
    const untypedProps: Record<string, unknown> = {
      role: 'presentation',
      'aria-label': 'Spoofed',
      'aria-hidden': false,
    }
    const { container } = render(<ImagePlaceholder {...untypedProps} />)
    const el = container.firstElementChild

    expect(el).toHaveAttribute('aria-hidden', 'true')
    expect(el).not.toHaveAttribute('role')
    expect(el).not.toHaveAttribute('aria-label')
  })

  it('keeps role="img" and the label when untyped role/aria props are spread in', () => {
    const untypedProps: Record<string, unknown> = {
      role: 'presentation',
      'aria-label': 'Spoofed',
      'aria-hidden': true,
    }
    render(<ImagePlaceholder label="Event cover" {...untypedProps} />)

    const img = screen.getByRole('img', { name: 'Event cover' })
    expect(img).not.toHaveAttribute('aria-hidden')
  })
})
