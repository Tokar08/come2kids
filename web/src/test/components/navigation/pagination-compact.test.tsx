import { fireEvent, render, screen } from '@testing-library/react'
import { Pagination } from '@/components'

const labelProps = {
  ariaLabel: 'Пагінація каталогу',
  firstLabel: 'Перша сторінка',
  previousLabel: 'Попередня сторінка',
  nextLabel: 'Наступна сторінка',
  lastLabel: 'Остання сторінка',
  pageLabel: 'Сторінка',
}

function renderCompact(page: number, totalPages: number) {
  const onPageChange = jest.fn()
  render(
    <Pagination
      variant="compact"
      pagination={{ page, pageSize: 9, totalCount: totalPages * 9, totalPages }}
      onPageChange={onPageChange}
      {...labelProps}
    />,
  )
  return onPageChange
}

describe('Pagination compact', () => {
  it('renders only prev/next arrows with the page / totalPages counter', () => {
    renderCompact(1, 4)

    expect(screen.getByRole('navigation', { name: 'Пагінація каталогу' })).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(2)
    expect(screen.getByText('1 / 4')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Сторінка 2' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Перша сторінка' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Остання сторінка' })).not.toBeInTheDocument()
  })

  it('disables previous on the first page and next on the last page', () => {
    const { unmount } = render(
      <Pagination
        variant="compact"
        pagination={{ page: 1, pageSize: 9, totalCount: 36, totalPages: 4 }}
        onPageChange={jest.fn()}
        {...labelProps}
      />,
    )
    expect(screen.getByRole('button', { name: 'Попередня сторінка' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Наступна сторінка' })).toBeEnabled()
    unmount()

    renderCompact(4, 4)
    expect(screen.getByRole('button', { name: 'Попередня сторінка' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Наступна сторінка' })).toBeDisabled()
  })

  it('calls onPageChange with the adjacent pages', () => {
    const onPageChange = renderCompact(2, 4)

    fireEvent.click(screen.getByRole('button', { name: 'Попередня сторінка' }))
    expect(onPageChange).toHaveBeenLastCalledWith(1)

    fireEvent.click(screen.getByRole('button', { name: 'Наступна сторінка' }))
    expect(onPageChange).toHaveBeenLastCalledWith(3)
  })

  it('keeps the full variant as the default', () => {
    render(
      <Pagination
        pagination={{ page: 1, pageSize: 9, totalCount: 36, totalPages: 4 }}
        onPageChange={jest.fn()}
        {...labelProps}
      />,
    )

    expect(screen.getByRole('button', { name: 'Перша сторінка' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Сторінка 4' })).toBeInTheDocument()
    expect(screen.queryByText('1 / 4')).not.toBeInTheDocument()
  })
})
