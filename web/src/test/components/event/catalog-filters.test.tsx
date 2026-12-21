import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CatalogFilters } from '@/components'

const baseProps = {
  city: '',
  from: '',
  to: '',
  format: '',
  sort: 'date',
  cityOptions: [
    { value: '', label: 'Усі міста' },
    { value: 'Київ', label: 'Київ' },
    { value: 'Львів', label: 'Львів' },
  ],
  formatOptions: [
    { value: '', label: 'Будь-який формат' },
    { value: 'offline', label: 'Офлайн' },
    { value: 'online', label: 'Онлайн' },
  ],
  sortOptions: [
    { value: 'date', label: 'За датою' },
    { value: 'price', label: 'За ціною' },
    { value: 'rating', label: 'За рейтингом' },
  ],
  cityLabel: 'Місто',
  fromLabel: 'Дата від',
  toLabel: 'Дата до',
  formatLabel: 'Формат',
  sortLabel: 'Сортування',
}

describe('CatalogFilters', () => {
  it('renders labelled selects and date inputs', () => {
    render(<CatalogFilters {...baseProps} onChange={jest.fn()} />)

    expect(screen.getByRole('combobox', { name: 'Місто' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Формат' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Сортування' })).toBeInTheDocument()
    expect(screen.getByLabelText('Дата від')).toHaveAttribute('type', 'date')
    expect(screen.getByLabelText('Дата до')).toHaveAttribute('type', 'date')
  })

  it('emits a city patch when the city select changes', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    render(<CatalogFilters {...baseProps} onChange={onChange} />)

    await user.selectOptions(screen.getByRole('combobox', { name: 'Місто' }), 'Київ')

    expect(onChange).toHaveBeenCalledWith({ city: 'Київ' })
  })

  it('emits date patches from the date inputs', () => {
    const onChange = jest.fn()
    render(<CatalogFilters {...baseProps} onChange={onChange} />)

    fireEvent.change(screen.getByLabelText('Дата від'), { target: { value: '2026-12-20' } })
    expect(onChange).toHaveBeenCalledWith({ from: '2026-12-20' })

    fireEvent.change(screen.getByLabelText('Дата до'), { target: { value: '2026-12-31' } })
    expect(onChange).toHaveBeenCalledWith({ to: '2026-12-31' })
  })

  it('emits format and sort patches from the selects', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    render(<CatalogFilters {...baseProps} onChange={onChange} />)

    await user.selectOptions(screen.getByRole('combobox', { name: 'Формат' }), 'online')
    expect(onChange).toHaveBeenCalledWith({ format: 'online' })

    await user.selectOptions(screen.getByRole('combobox', { name: 'Сортування' }), 'rating')
    expect(onChange).toHaveBeenCalledWith({ sort: 'rating' })
  })
})
