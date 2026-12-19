import { cn } from '@/utils'

describe('cn', () => {
  it('joins truthy class names', () => {
    expect(cn('a', 'b')).toBe('a b')
  })

  it('drops empty values', () => {
    expect(cn('a', false, null, undefined, 'b')).toBe('a b')
  })

  it('keeps the last conflicting colour', () => {
    expect(cn('bg-brand', 'bg-accent')).toBe('bg-accent')
  })

  it('overrides a conflicting size and keeps unrelated classes', () => {
    expect(cn('h-11 px-6', 'h-9')).toBe('px-6 h-9')
  })

  it('dedupes custom elevation shadows', () => {
    expect(cn('shadow-elevation-1', 'shadow-elevation-2')).toBe('shadow-elevation-2')
  })

  it('lets a default shadow override a custom one', () => {
    expect(cn('shadow-elevation-2', 'shadow-md')).toBe('shadow-md')
  })

  it('keeps font size when overriding text colour', () => {
    expect(cn('text-sm text-ink-900', 'text-brand')).toBe('text-sm text-brand')
  })

  it('dedupes the custom heading font', () => {
    expect(cn('font-sans', 'font-heading')).toBe('font-heading')
  })

  it('keeps an explicit line height when only the font size is overridden', () => {
    expect(cn('text-base leading-normal', 'text-sm')).toBe('leading-normal text-sm')
  })

  it('lets a font size with a line-height modifier replace an earlier line height', () => {
    expect(cn('leading-normal', 'text-sm/6')).toBe('text-sm/6')
  })

  it('dedupes the custom logo font', () => {
    expect(cn('font-heading', 'font-logo')).toBe('font-logo')
  })

  it('keeps the last text style', () => {
    expect(cn('typo-h1', 'typo-body-m')).toBe('typo-body-m')
  })

  it('lets a text style replace earlier font classes', () => {
    expect(cn('font-sans text-lg font-bold leading-none', 'typo-label-m')).toBe('typo-label-m')
  })

  it('keeps text colour next to a text style', () => {
    expect(cn('typo-body-s text-text-secondary', 'typo-body-m')).toBe(
      'text-text-secondary typo-body-m',
    )
  })

  it('keeps shadows on different variants', () => {
    expect(cn('shadow-elevation-2', 'focus-visible:shadow-focus-ring')).toBe(
      'shadow-elevation-2 focus-visible:shadow-focus-ring',
    )
  })
})
