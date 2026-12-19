import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Link as RouterLink, Routes } from 'react-router-dom'

import { Link } from '@/components'

describe('Link', () => {
  it('renders an <a href> with spec typography and colours by default', () => {
    render(<Link href="/events">Усі події</Link>)

    const link = screen.getByRole('link', { name: 'Усі події' })
    expect(link.tagName).toBe('A')
    expect(link).toHaveAttribute('href', '/events')
    expect(link).toHaveClass(
      'inline-flex',
      'items-center',
      'gap-1',
      'font-sans',
      'font-semibold',
      'text-base/[1.4]',
      'text-brand',
      'hover:text-brand-pressed',
      'transition-colors',
      'duration-150',
      'ease-out',
      'focus-visible:shadow-focus-ring',
    )
    expect(link.querySelector('svg')).not.toBeInTheDocument()
  })

  it('renders a decorative 16px arrow when arrow is set', () => {
    render(
      <Link href="/events" arrow>
        Усі події
      </Link>,
    )

    const svg = screen.getByRole('link', { name: 'Усі події' }).querySelector('svg')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('width', '16')
    expect(svg).toHaveAttribute('height', '16')
  })

  it('renders through a react-router Link via `as` and navigates with `to`', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route
            path="/"
            element={
              <Link as={RouterLink} to="/events" className="mt-2">
                Усі події
              </Link>
            }
          />
          <Route path="/events" element={<p>Events page</p>} />
        </Routes>
      </MemoryRouter>,
    )

    const link = screen.getByRole('link', { name: 'Усі події' })
    expect(link).toHaveAttribute('href', '/events')
    expect(link).toHaveClass('text-brand', 'mt-2')

    await user.click(link)
    expect(screen.getByText('Events page')).toBeInTheDocument()
  })

  it('types props from the `as` element', () => {
    // @ts-expect-error `to` is not a valid prop of the default <a> element
    render(<Link to="/events">Усі події</Link>)

    expect(screen.getByText('Усі події')).toBeInTheDocument()
  })
})
