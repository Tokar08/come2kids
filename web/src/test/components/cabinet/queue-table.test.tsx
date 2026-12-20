import { render, screen, within } from '@testing-library/react'

import { QueueTable } from '@/components'

interface Row {
  id: number
  name: string
  email: string
}

const rows: Row[] = [
  { id: 1, name: 'Студія «Глина»', email: 'hello@glyna.ua' },
  { id: 2, name: 'Футбольна академія «Зірка»', email: 'info@zirka.ua' },
]

describe('QueueTable', () => {
  it('renders header and one row per item', () => {
    render(
      <QueueTable
        label="Організації"
        rows={rows}
        rowKey={(row) => row.id}
        columns={[
          { key: 'name', label: 'Назва', emphasis: true, render: (row) => row.name },
          { key: 'owner', label: 'Власник', width: 170, render: (row) => row.email },
        ]}
      />,
    )

    const table = screen.getByRole('table', { name: 'Організації' })
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((cell) => cell.textContent),
    ).toEqual(['Назва', 'Власник'])
    expect(within(table).getAllByRole('row')).toHaveLength(3)
    expect(screen.getByText('info@zirka.ua')).toBeInTheDocument()
  })

  it('renders the expanded panel only for the chosen row', () => {
    render(
      <QueueTable
        label="Журнал"
        rows={rows}
        rowKey={(row) => row.id}
        columns={[{ key: 'name', label: 'Назва', render: (row) => row.name }]}
        renderExpanded={(row) => (row.id === 2 ? <p>Metadata of {row.id}</p> : null)}
      />,
    )
    expect(screen.getByText('Metadata of 2')).toBeInTheDocument()
    expect(screen.queryByText('Metadata of 1')).not.toBeInTheDocument()
  })
})
