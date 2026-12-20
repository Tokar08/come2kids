function firstLetter(part?: string): string {
  // Array.from splits by code point, so a leading astral character stays whole.
  return Array.from(part?.trim() ?? '')[0] ?? ''
}

/**
 * Builds avatar initials from first/last name (or an organization name as
 * `first`): first letter of each trimmed part, uppercased with Ukrainian
 * locale rules. Returns `fallback` when both parts are empty or whitespace.
 *
 * getInitials('Олена', 'Коваль') -> 'ОК'; getInitials('єва') -> 'Є'
 */
export function getInitials(first?: string, last?: string, fallback = ''): string {
  const letters = firstLetter(first) + firstLetter(last)
  return letters ? letters.toLocaleUpperCase('uk') : fallback
}
