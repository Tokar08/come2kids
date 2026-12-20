import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Badge, Drawer, Modal, Pagination, Tabs } from '@/components'

describe('Drawer', () => {
  it('renders a labelled dialog and closes on Escape and scrim click', async () => {
    const onClose = jest.fn()
    render(
      <Drawer
        isOpen
        onClose={onClose}
        title="Студія «Глина»"
        closeLabel="Закрити"
        footer={<button>Схвалити</button>}
      >
        <p>Опис</p>
      </Drawer>,
    )

    expect(screen.getByRole('dialog', { name: 'Студія «Глина»' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Схвалити' })).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')
    fireEvent.click(screen.getByTestId('drawer-scrim'))
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('renders nothing when closed', () => {
    render(
      <Drawer isOpen={false} onClose={jest.fn()} title="X" closeLabel="Закрити">
        <p>Опис</p>
      </Drawer>,
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('Modal', () => {
  it('closes from the close button', async () => {
    const onClose = jest.fn()
    render(
      <Modal isOpen onClose={onClose} title="Відхилити заявку?" closeLabel="Закрити">
        <p>Текст</p>
      </Modal>,
    )
    expect(screen.getByRole('dialog', { name: 'Відхилити заявку?' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Закрити' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

describe('Tabs', () => {
  it('marks the active tab and moves with arrow keys', async () => {
    const onChange = jest.fn()
    render(
      <Tabs
        label="Статус"
        options={[
          { value: 'pending', label: 'На розгляді · 4' },
          { value: 'all', label: 'Усі' },
        ]}
        value="pending"
        onChange={onChange}
      />,
    )

    const active = screen.getByRole('tab', { name: 'На розгляді · 4' })
    expect(active).toHaveAttribute('aria-selected', 'true')
    active.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(onChange).toHaveBeenCalledWith('all')
  })
})

describe('Badge and Pagination', () => {
  it('renders a badge label', () => {
    render(<Badge tone="accent">На розгляді</Badge>)
    expect(screen.getByText('На розгляді')).toBeInTheDocument()
  })

  it('disables previous on the first page and moves forward', async () => {
    const onChange = jest.fn()
    render(
      <Pagination
        page={1}
        totalPages={3}
        onChange={onChange}
        previousLabel="Попередня"
        nextLabel="Наступна"
      />,
    )
    expect(screen.getByRole('button', { name: 'Попередня' })).toBeDisabled()
    expect(screen.getByText('1 / 3')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Наступна' }))
    expect(onChange).toHaveBeenCalledWith(2)
  })
})
