import { render, screen } from '@testing-library/react'

import { BulletItem } from '@/components'

describe('BulletItem', () => {
  it('renders a list item by default', () => {
    render(
      <ul>
        <BulletItem>Безкоштовний вхід</BulletItem>
      </ul>,
    )

    const item = screen.getByRole('listitem')
    expect(item).toHaveTextContent('Безкоштовний вхід')
    expect(item).toHaveClass('flex', 'items-start', 'gap-3', 'typo-body-m', 'text-text-primary')
  })

  it('renders a div when as="div"', () => {
    const { container } = render(<BulletItem as="div">Безкоштовний вхід</BulletItem>)

    expect(screen.queryByRole('listitem')).toBeNull()
    expect(container.firstElementChild?.tagName).toBe('DIV')
  })

  it('hides the pink dot from assistive tech', () => {
    const { container } = render(<BulletItem as="div">Безкоштовний вхід</BulletItem>)

    const dotWrap = container.querySelector('[aria-hidden="true"]')
    expect(dotWrap).toHaveClass('h-6', 'w-2')
    expect(dotWrap?.firstElementChild).toHaveClass('size-2', 'rounded-full', 'bg-icon-accent')
  })
})
