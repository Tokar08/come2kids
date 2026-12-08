import { render, screen } from '@testing-library/react'

import { TicketStatusBadge } from '@/components/TicketStatusBadge'

describe('TicketStatusBadge', () => {
  it('renders the Ukrainian label for a valid ticket', () => {
    render(<TicketStatusBadge status="valid" />)

    expect(screen.getByText('Дійсний')).toBeInTheDocument()
  })

  it('applies the style of the given status', () => {
    render(<TicketStatusBadge status="cancelled" />)

    expect(screen.getByText('Скасований')).toHaveClass('bg-rose-100')
  })
})
