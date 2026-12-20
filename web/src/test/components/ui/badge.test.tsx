import { render, screen } from '@testing-library/react'

import { Badge, type BadgeTone } from '@/components'

const getDot = (badge: HTMLElement) => badge.querySelector('[aria-hidden="true"]')

describe('Badge', () => {
  it.each<[BadgeTone, string, string, string]>([
    ['neutral', 'bg-bg-muted', 'text-text-secondary', 'bg-current'],
    ['brand', 'bg-bg-primary-subtle', 'text-text-brand', 'bg-current'],
    ['success', 'bg-bg-success', 'text-text-success', 'bg-current'],
    ['accent', 'bg-bg-accent-subtle', 'text-text-primary', 'bg-icon-accent'],
    ['danger', 'bg-bg-danger', 'text-text-danger', 'bg-current'],
  ])('applies %s tone classes', (tone, bg, text, dot) => {
    render(<Badge tone={tone}>Мітка</Badge>)

    const badge = screen.getByText('Мітка')
    expect(badge).toHaveClass('typo-label-s', 'h-7', 'px-3', 'gap-2', 'rounded-full', bg, text)
    expect(getDot(badge)).toHaveClass('size-1.5', 'rounded-full', dot)
  })

  it('defaults to the neutral tone with a dot', () => {
    render(<Badge>Мітка</Badge>)

    const badge = screen.getByText('Мітка')
    expect(badge).toHaveClass('bg-bg-muted', 'text-text-secondary')
    expect(getDot(badge)).toBeInTheDocument()
  })

  it('hides the dot when dot is false', () => {
    render(<Badge dot={false}>Мітка</Badge>)

    expect(getDot(screen.getByText('Мітка'))).toBeNull()
  })

  it('passes span attributes and className through', () => {
    render(
      <Badge data-testid="badge" className="ml-2">
        Мітка
      </Badge>,
    )

    expect(screen.getByTestId('badge')).toHaveClass('ml-2')
  })
})
