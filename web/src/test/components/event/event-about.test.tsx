import { render, screen } from '@testing-library/react'
import { EventAbout } from '@/components'

describe('EventAbout', () => {
  it('renders the title and paragraphs', () => {
    render(<EventAbout title="Про подію" paragraphs={['Перший абзац.', 'Другий абзац.']} />)

    expect(screen.getByRole('heading', { name: 'Про подію' })).toBeInTheDocument()
    expect(screen.getByText('Перший абзац.')).toBeInTheDocument()
    expect(screen.getByText('Другий абзац.')).toBeInTheDocument()
  })

  it('renders the duration row only when both label and text are provided', () => {
    const { rerender } = render(
      <EventAbout title="Про подію" paragraphs={['Абзац.']} durationLabel="Тривалість" />,
    )
    expect(screen.queryByText('Тривалість:')).not.toBeInTheDocument()

    rerender(
      <EventAbout
        title="Про подію"
        paragraphs={['Абзац.']}
        durationLabel="Тривалість"
        durationText="1 год 30 хв"
      />,
    )
    expect(screen.getByText('Тривалість:')).toBeInTheDocument()
    expect(screen.getByText('1 год 30 хв')).toBeInTheDocument()
  })
})
