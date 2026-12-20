import { render, screen } from '@testing-library/react'

import {
  StatusBadge,
  type BadgeTone,
  type StatusBadgeProps,
  type StatusByDomain,
  type StatusDomain,
} from '@/components'

const TONE_BG: Record<BadgeTone, string> = {
  neutral: 'bg-bg-muted',
  brand: 'bg-bg-primary-subtle',
  success: 'bg-bg-success',
  accent: 'bg-bg-accent-subtle',
  danger: 'bg-bg-danger',
}

// Figma 02 Components, "API status mapping" table.
const CASES: [StatusDomain, string, BadgeTone, string][] = [
  ['event', 'draft', 'neutral', 'Чернетка'],
  ['event', 'under_review', 'accent', 'На модерації'],
  ['event', 'published', 'success', 'Опубліковано'],
  ['event', 'rejected', 'danger', 'Відхилено'],
  ['event', 'cancelled', 'neutral', 'Скасовано'],
  ['event', 'cancelled_by_organizer', 'danger', 'Скасовано організатором'],
  ['eventRevision', 'under_review', 'accent', 'Зміни на модерації'],
  ['eventRevision', 'approved', 'success', 'Зміни схвалено'],
  ['eventRevision', 'rejected', 'danger', 'Зміни відхилено'],
  ['eventRevision', 'withdrawn', 'neutral', 'Відкликано'],
  ['organization', 'pending_approval', 'accent', 'Очікує схвалення'],
  ['organization', 'approved', 'success', 'Схвалено'],
  ['organization', 'rejected', 'danger', 'Відхилено'],
  ['organization', 'blocked', 'danger', 'Заблоковано'],
  ['order', 'pending', 'accent', 'Очікує оплати'],
  ['order', 'paid', 'success', 'Оплачено'],
  ['order', 'cancelled', 'neutral', 'Скасовано'],
  ['order', 'expired', 'neutral', 'Час вийшов'],
  ['ticket', 'valid', 'success', 'Дійсний'],
  ['ticket', 'used', 'neutral', 'Використано'],
  ['ticket', 'cancelled', 'danger', 'Скасовано'],
  ['appeal', 'open', 'brand', 'Розглядається'],
  ['appeal', 'accepted', 'success', 'Прийнято'],
  ['appeal', 'rejected', 'danger', 'Відхилено'],
  ['question', 'hidden', 'neutral', 'Приховано'],
]

describe('StatusBadge', () => {
  it.each(CASES)('%s/%s renders %s tone with label "%s"', (domain, status, tone, label) => {
    render(<StatusBadge domain={domain} status={status as StatusByDomain[StatusDomain]} />)

    expect(screen.getByText(label)).toHaveClass(TONE_BG[tone])
  })

  it('passes className through to the badge', () => {
    render(<StatusBadge domain="order" status="paid" className="ml-2" />)

    expect(screen.getByText('Оплачено')).toHaveClass('ml-2')
  })

  it('rejects a status from another domain at compile time', () => {
    // Never rendered: the point is the type check — ts-jest fails the run if this @ts-expect-error becomes unused.
    const renderMismatch = () => (
      // @ts-expect-error -- "paid" is an order status, not a ticket status
      <StatusBadge domain="ticket" status="paid" />
    )

    expect(typeof renderMismatch).toBe('function')
  })
  it.each([
    ['ticket', 'refunded'],
    ['invoice', 'paid'],
    ['ticket', 'toString'],
  ])('falls back to a neutral badge with the raw status for unknown %s/%s', (domain, status) => {
    const errorSpy = jest.spyOn(console, 'error')
    const warnSpy = jest.spyOn(console, 'warn')
    const unknownProps = { domain, status } as unknown as StatusBadgeProps

    render(<StatusBadge {...unknownProps} />)

    expect(screen.getByText(status)).toHaveClass('bg-bg-muted', 'text-text-secondary')
    expect(errorSpy).not.toHaveBeenCalled()
    expect(warnSpy).not.toHaveBeenCalled()
    errorSpy.mockRestore()
    warnSpy.mockRestore()
  })
})
