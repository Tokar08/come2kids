import { render, screen } from '@testing-library/react'

import { Divider } from '@/components'

describe('Divider', () => {
  it('is a horizontal separator by default', () => {
    render(<Divider />)

    const divider = screen.getByRole('separator')
    expect(divider).toHaveAttribute('aria-orientation', 'horizontal')
    expect(divider).toHaveClass('h-px', 'w-full', 'bg-border-subtle')
  })

  it('supports the vertical orientation', () => {
    render(<Divider orientation="vertical" />)

    const divider = screen.getByRole('separator')
    expect(divider).toHaveAttribute('aria-orientation', 'vertical')
    expect(divider).toHaveClass('w-px', 'self-stretch', 'bg-border-subtle')
  })

  it('is hidden from assistive tech when decorative', () => {
    const { container } = render(<Divider decorative />)

    expect(screen.queryByRole('separator')).toBeNull()
    const divider = container.firstElementChild
    expect(divider).toHaveAttribute('aria-hidden', 'true')
    expect(divider).not.toHaveAttribute('aria-orientation')
  })
})
