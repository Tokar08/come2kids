import { render } from '@testing-library/react'

import { Skeleton } from '@/components'

describe('Skeleton', () => {
  it('defaults to the line shape with base, pulse and reduced-motion classes', () => {
    const { container } = render(<Skeleton />)
    const el = container.firstElementChild

    expect(el).toHaveAttribute('aria-hidden', 'true')
    expect(el).toHaveClass(
      'bg-bg-muted',
      'animate-skeleton-pulse',
      'motion-reduce:animate-none',
      'rounded-sm',
      'h-4',
      'w-full',
    )
  })

  it.each([
    ['line', ['rounded-sm', 'h-4', 'w-full']],
    ['circle', ['rounded-full', 'size-10']],
    ['block', ['rounded-md', 'h-45', 'w-full']],
  ] as const)('applies radius and default size for shape %s', (shape, classes) => {
    const { container } = render(<Skeleton shape={shape} />)

    expect(container.firstElementChild).toHaveClass(...classes)
  })

  it('drops default size classes when unsized, keeping consumer sizing and radius', () => {
    const { container } = render(<Skeleton shape="line" unsized className="h-4 w-60" />)
    const el = container.firstElementChild

    expect(el).toHaveClass('h-4', 'w-60', 'rounded-sm', 'animate-skeleton-pulse')
    expect(el).not.toHaveClass('w-full')
  })

  it('drops circle default size when unsized', () => {
    const { container } = render(<Skeleton shape="circle" unsized className="size-14" />)
    const el = container.firstElementChild

    expect(el).toHaveClass('size-14', 'rounded-full')
    expect(el).not.toHaveClass('size-10')
  })

  it('drops block default size when unsized', () => {
    const { container } = render(<Skeleton shape="block" unsized className="h-80 w-80" />)
    const el = container.firstElementChild

    expect(el).toHaveClass('h-80', 'w-80', 'rounded-md')
    expect(el).not.toHaveClass('h-45', 'w-full')
  })

  it('stays aria-hidden even if an untyped aria-hidden prop is spread in', () => {
    const untypedProps: Record<string, unknown> = { 'aria-hidden': false }
    const { container } = render(<Skeleton {...untypedProps} />)

    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  })
})
