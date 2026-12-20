import { render, screen } from '@testing-library/react'

import { TicketStatusBadge } from '@/components'

describe('TicketStatusBadge', () => {
  it.each([
    ['valid', 'Дійсний', 'bg-bg-success'],
    ['used', 'Використано', 'bg-bg-muted'],
    ['cancelled', 'Скасовано', 'bg-bg-danger'],
  ] as const)('renders the Figma label and tone for a %s ticket', (status, label, bg) => {
    render(<TicketStatusBadge status={status} />)

    expect(screen.getByText(label)).toHaveClass(bg)
  })

  it('passes className through', () => {
    render(<TicketStatusBadge status="valid" className="ml-2" />)

    expect(screen.getByText('Дійсний')).toHaveClass('ml-2')
  })
})
