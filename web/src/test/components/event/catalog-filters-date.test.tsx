import { fireEvent, render, screen } from '@testing-library/react'
import { CatalogFilters } from '@/components'

const baseProps = {
  city: '',
  from: '',
  to: '',
  format: '',
  sort: 'date',
  cityOptions: [{ value: '', label: 'Усі міста' }],
  formatOptions: [{ value: '', label: 'Будь-який формат' }],
  sortOptions: [{ value: 'date', label: 'Спершу найближчі' }],
  cityLabel: 'Місто',
  fromLabel: 'Дата від',
  toLabel: 'Дата до',
  formatLabel: 'Формат',
  sortLabel: 'Сортування',
}

describe('CatalogFilters date fields', () => {
  it('places the calendar icon inside the field on the left with pl-10 input', () => {
    render(<CatalogFilters {...baseProps} onChange={jest.fn()} />)

    const fromInput = screen.getByLabelText('Дата від')
    expect(fromInput).toHaveAttribute('type', 'date')
    expect(fromInput).toHaveClass('pl-10')

    const icon = fromInput.parentElement?.querySelector('svg')
    expect(icon).toHaveClass('absolute', 'left-3', 'pointer-events-none')

    const toInput = screen.getByLabelText('Дата до')
    expect(toInput).toHaveClass('pl-10')
    expect(toInput.parentElement?.querySelector('svg')).toHaveClass('left-3')
  })

  it('stretches the transparent webkit picker indicator over the whole field', () => {
    render(<CatalogFilters {...baseProps} onChange={jest.fn()} />)

    const input = screen.getByLabelText('Дата від')
    expect(input).toHaveClass(
      '[&::-webkit-calendar-picker-indicator]:absolute',
      '[&::-webkit-calendar-picker-indicator]:inset-0',
      '[&::-webkit-calendar-picker-indicator]:h-full',
      '[&::-webkit-calendar-picker-indicator]:w-full',
      '[&::-webkit-calendar-picker-indicator]:opacity-0',
      '[&::-webkit-calendar-picker-indicator]:cursor-pointer',
    )
  })

  it('emits date patches from the date inputs', () => {
    const onChange = jest.fn()
    render(<CatalogFilters {...baseProps} onChange={onChange} />)

    fireEvent.change(screen.getByLabelText('Дата від'), { target: { value: '2026-12-20' } })
    expect(onChange).toHaveBeenCalledWith({ from: '2026-12-20' })

    fireEvent.change(screen.getByLabelText('Дата до'), { target: { value: '2027-03-31' } })
    expect(onChange).toHaveBeenCalledWith({ to: '2027-03-31' })
  })
})
