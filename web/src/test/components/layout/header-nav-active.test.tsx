import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { HeaderNav } from '@/components'

const items = [
  { label: 'Події', href: '/events', activeOn: ['/', '/events'] },
  { label: 'Організації', href: '/organizations' },
]

function renderNav(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <HeaderNav items={items} ariaLabel="Головна навігація" />
    </MemoryRouter>,
  )
}

describe('HeaderNav activeOn', () => {
  it.each(['/', '/events', '/events/7'])(
    'activates «Події» via activeOn on %s with aria-current and the dot',
    (path) => {
      renderNav(path)

      const link = screen.getByRole('link', { name: 'Події' })
      expect(link).toHaveClass('text-brand')
      expect(link).toHaveAttribute('aria-current', 'page')
      expect(link.querySelector('span')).toHaveClass('bg-accent', 'rounded-full')
    },
  )

  it('does not activate «Події» on a lookalike prefix or another section', () => {
    const { unmount } = renderNav('/events-archive')
    expect(screen.getByRole('link', { name: 'Події' })).toHaveClass('text-ink-900')
    expect(screen.getByRole('link', { name: 'Події' })).not.toHaveAttribute('aria-current')
    unmount()

    renderNav('/organizations')
    expect(screen.getByRole('link', { name: 'Події' })).toHaveClass('text-ink-900')
    expect(screen.getByRole('link', { name: 'Події' }).querySelector('span')).toBeNull()
  })

  it('falls back to href matching for items without activeOn', () => {
    renderNav('/organizations/5')

    const link = screen.getByRole('link', { name: 'Організації' })
    expect(link).toHaveClass('text-brand')
    expect(link).toHaveAttribute('aria-current', 'page')
    expect(link.querySelector('span')).toHaveClass('bg-accent')
  })

  it('keeps hover and focus states on inactive items', () => {
    renderNav('/')

    const inactive = screen.getByRole('link', { name: 'Організації' })
    expect(inactive).toHaveClass('hover:text-brand', 'focus-visible:shadow-focus-ring')
  })
})
