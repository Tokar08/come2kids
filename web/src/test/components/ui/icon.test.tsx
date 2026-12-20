import { render, screen } from '@testing-library/react'
import { Mail } from 'lucide-react'

import { Icon } from '@/components'

describe('Icon', () => {
  it('renders an svg with md size, stroke width 2 and shrink-0 by default', () => {
    const { container } = render(<Icon icon={Mail} />)

    const svg = container.querySelector('svg')
    expect(svg).toBeInTheDocument()
    expect(svg).toHaveAttribute('width', '20')
    expect(svg).toHaveAttribute('height', '20')
    expect(svg).toHaveAttribute('stroke-width', '2')
    expect(svg).toHaveClass('shrink-0')
  })

  it.each([
    ['sm', '16'],
    ['md', '20'],
    ['lg', '24'],
  ] as const)('renders size %s as %spx', (size, px) => {
    render(<Icon icon={Mail} size={size} data-testid="icon" />)

    const svg = screen.getByTestId('icon')
    expect(svg).toHaveAttribute('width', px)
    expect(svg).toHaveAttribute('height', px)
  })

  it.each([
    ['primary', 'text-icon-primary'],
    ['muted', 'text-icon-muted'],
    ['brand', 'text-icon-brand'],
    ['accent', 'text-icon-accent'],
    ['on-primary', 'text-icon-on-primary'],
  ] as const)('applies tone %s as class %s', (tone, className) => {
    render(<Icon icon={Mail} tone={tone} data-testid="icon" />)

    expect(screen.getByTestId('icon')).toHaveClass(className)
  })

  it('adds no colour class for the default current tone', () => {
    render(<Icon icon={Mail} data-testid="icon" />)

    const svg = screen.getByTestId('icon')
    expect(svg).toHaveAttribute('stroke', 'currentColor')
    expect(svg.getAttribute('class')).not.toMatch(/\btext-/)
  })

  it('merges a custom className', () => {
    render(<Icon icon={Mail} tone="brand" className="mr-2" data-testid="icon" />)

    expect(screen.getByTestId('icon')).toHaveClass('shrink-0', 'text-icon-brand', 'mr-2')
  })

  it('is hidden from assistive technology without a label', () => {
    render(<Icon icon={Mail} data-testid="icon" />)

    const svg = screen.getByTestId('icon')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).not.toHaveAttribute('role')
    expect(svg).not.toHaveAttribute('aria-label')
  })

  it('exposes role="img" with an accessible name when label is given', () => {
    render(<Icon icon={Mail} label="Email" />)

    const svg = screen.getByRole('img', { name: 'Email' })
    expect(svg).toHaveAttribute('aria-label', 'Email')
    expect(svg).not.toHaveAttribute('aria-hidden')
  })
})
