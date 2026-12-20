import { getInitials } from '@/components'

describe('getInitials', () => {
  it('takes the first letter of both names', () => {
    expect(getInitials('Olena', 'Koval')).toBe('OK')
  })

  it('works with only the first name', () => {
    expect(getInitials('Olena')).toBe('O')
    expect(getInitials('Olena', '')).toBe('O')
  })

  it('works with only the last name', () => {
    expect(getInitials(undefined, 'Koval')).toBe('K')
    expect(getInitials('', 'Koval')).toBe('K')
  })

  it.each([
    [undefined, undefined],
    ['', ''],
    ['   ', '\t\n'],
  ])('returns the fallback for empty input (%p, %p)', (first, last) => {
    expect(getInitials(first, last, '?')).toBe('?')
  })

  it('defaults the fallback to an empty string', () => {
    expect(getInitials()).toBe('')
  })

  it('trims surrounding whitespace before taking letters', () => {
    expect(getInitials('  olena ', '\tkoval')).toBe('OK')
  })

  it('uppercases lowercase input', () => {
    expect(getInitials('olena', 'koval')).toBe('OK')
  })

  it.each([
    ['олена', 'коваль', 'ОК'],
    ['єва', 'їжак', 'ЄЇ'],
    ['ґанна', 'іванів', 'ҐІ'],
  ])('handles Cyrillic: %s %s -> %s', (first, last, expected) => {
    expect(getInitials(first, last)).toBe(expected)
  })

  it('uses an organization name passed as the first part', () => {
    expect(getInitials('Дитячий клуб')).toBe('Д')
  })
})
