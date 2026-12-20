import { render, screen } from '@testing-library/react'

import { Alert, type AlertTone } from '@/components'

const TONES: {
  tone: AlertTone
  role: 'alert' | 'status'
  container: string[]
  icon: string
  iconPath: string
}[] = [
  {
    tone: 'info',
    role: 'status',
    container: ['bg-bg-primary-subtle', 'border-border-brand'],
    icon: 'text-icon-brand',
    iconPath: 'M12 16v-4',
  },
  {
    tone: 'success',
    role: 'status',
    container: ['bg-bg-success', 'border-border-success'],
    icon: 'text-text-success',
    iconPath: 'm16 9-5.5 5.5L8 12',
  },
  {
    tone: 'danger',
    role: 'alert',
    container: ['bg-bg-danger', 'border-border-danger'],
    icon: 'text-text-danger',
    iconPath: 'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3',
  },
  {
    tone: 'accent',
    role: 'status',
    container: ['bg-bg-accent-subtle', 'border-border-accent'],
    icon: 'text-icon-accent',
    iconPath: 'M12 6v6l4 2',
  },
]

describe('Alert', () => {
  it.each(TONES)(
    'renders $tone tone with its colours, default icon and role="$role"',
    ({ tone, role, container, icon, iconPath }) => {
      render(
        <Alert tone={tone} title="Заголовок">
          Опис
        </Alert>,
      )

      const alert = screen.getByRole(role)
      expect(alert).toHaveClass(
        'flex',
        'items-start',
        'gap-3',
        'rounded-md',
        'border-2',
        'px-5',
        'py-4',
        ...container,
      )

      const iconSlot = alert.firstElementChild as HTMLElement
      expect(iconSlot).toHaveAttribute('aria-hidden', 'true')
      expect(iconSlot).toHaveClass('size-6', 'shrink-0', '[&>svg]:size-full', icon)

      const svg = iconSlot.querySelector('svg')
      expect(svg).toHaveAttribute('viewBox', '0 0 24 24')
      expect(svg).toHaveAttribute('stroke', 'currentColor')
      expect(svg).toHaveAttribute('stroke-width', '2')
      expect(svg).toHaveAttribute('aria-hidden', 'true')
      expect(iconSlot.querySelector(`path[d="${iconPath}"]`)).toBeInTheDocument()
    },
  )

  it('defaults to the info tone', () => {
    render(<Alert>Посилання дійсне протягом 15 хвилин.</Alert>)

    expect(screen.getByRole('status')).toHaveClass('bg-bg-primary-subtle', 'border-border-brand')
  })

  it('renders title, description and action with their typography', () => {
    render(
      <Alert tone="accent" title="Очікує перевірки" action={<a href="/details">Детальніше</a>}>
        Ми перевіримо дані протягом доби.
      </Alert>,
    )

    expect(screen.getByText('Очікує перевірки')).toHaveClass('typo-label-l', 'text-text-primary')
    expect(screen.getByText('Ми перевіримо дані протягом доби.')).toHaveClass(
      'typo-body-s',
      'text-text-secondary',
    )
    expect(screen.getByRole('link', { name: 'Детальніше' })).toHaveAttribute('href', '/details')
  })

  it('omits title, description and action when not given', () => {
    render(<Alert data-testid="alert" />)

    const texts = screen.getByTestId('alert').lastElementChild as HTMLElement
    expect(texts).toHaveClass('flex', 'min-w-0', 'flex-1', 'flex-col', 'gap-1')
    expect(texts).toBeEmptyDOMElement()
  })

  it('skips empty values (null, false, empty string) in every text slot', () => {
    render(
      <Alert data-testid="alert" title="" action={false}>
        {null}
      </Alert>,
    )

    const texts = screen.getByTestId('alert').lastElementChild as HTMLElement
    expect(texts).toBeEmptyDOMElement()
  })

  it('renders a numeric 0 deliberately passed to title, description and action', () => {
    render(
      <Alert data-testid="alert" title={0} action={0}>
        {0}
      </Alert>,
    )

    const texts = screen.getByTestId('alert').lastElementChild as HTMLElement
    expect(texts.children).toHaveLength(3)
    expect(texts.children[0]).toHaveClass('typo-label-l')
    expect(texts.children[1]).toHaveClass('typo-body-s')
    for (const slot of Array.from(texts.children)) {
      expect(slot).toHaveTextContent(/^0$/)
    }
  })

  it('keeps description styling when there is no title', () => {
    render(<Alert>Лише опис</Alert>)

    expect(screen.getByText('Лише опис')).toHaveClass('typo-body-s', 'text-text-secondary')
    expect(screen.queryByText('Лише опис')).not.toHaveClass('typo-label-l')
  })

  it('replaces the default icon with a custom one', () => {
    render(<Alert tone="info" icon={<svg data-testid="custom-alert-icon" />} title="Інформація" />)

    const custom = screen.getByTestId('custom-alert-icon')
    const iconSlot = custom.parentElement as HTMLElement
    expect(iconSlot).toHaveClass('[&>svg]:size-full')
    expect(iconSlot.querySelectorAll('svg')).toHaveLength(1)
    expect(iconSlot.querySelector('path[d="M12 16v-4"]')).not.toBeInTheDocument()
  })

  it('lets a consumer role override the tone role', () => {
    render(
      <Alert tone="danger" role="status" title="Помилка">
        Опис
      </Alert>,
    )

    expect(screen.getByRole('status')).toHaveClass('bg-bg-danger')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('passes through div props and merges className', () => {
    render(<Alert id="org-status" className="w-140" data-testid="alert" />)

    const alert = screen.getByTestId('alert')
    expect(alert).toHaveAttribute('id', 'org-status')
    expect(alert).toHaveClass('w-140', 'rounded-md')
  })
})
