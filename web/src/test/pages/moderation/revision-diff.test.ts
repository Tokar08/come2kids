import { revisionDiffLines } from '@/pages/moderation/revision-diff'
import type { DiffLabels } from '@/pages/moderation/revision-diff'

const labels: DiffLabels = {
  fields: { start_at: 'Початок', city: 'Місто', category_id: 'Категорія' },
  price: (ticket) => `Квитки: ${ticket}`,
  quantity: (ticket) => `Квитки: ${ticket}, кількість`,
  ticketName: (ticket) => `Квитки: ${ticket}`,
  title: (locale) => `Назва (${locale})`,
  description: (locale) => `Опис (${locale})`,
  images: 'Фото',
  empty: '—',
  formatDateTime: (iso) => `date:${iso}`,
  category: (id) => (id === 3 ? 'Творчість' : undefined),
}

describe('revisionDiffLines', () => {
  it('formats plain, time and category fields', () => {
    const lines = revisionDiffLines(
      [
        { field: 'city', old: 'Львів', new: 'Київ' },
        { field: 'start_at', old: '2026-12-14T10:00:00.000Z', new: '2026-12-21T10:00:00.000Z' },
        { field: 'category_id', old: 3, new: 9 },
        { field: 'address', old: null, new: 'вул. Січових Стрільців, 1' },
      ],
      labels,
    )

    expect(lines.map(({ field, before, after }) => [field, before, after])).toEqual([
      ['Місто', 'Львів', 'Київ'],
      ['Початок', 'date:2026-12-14T10:00:00.000Z', 'date:2026-12-21T10:00:00.000Z'],
      ['Категорія', 'Творчість', '9'],
      ['address', '—', 'вул. Січових Стрільців, 1'],
    ])
  })

  it('splits ticket types into price / quantity lines and reports removed tickets', () => {
    const lines = revisionDiffLines(
      [
        {
          field: 'ticket_types',
          old: [
            { id: 1, name: 'Дитячий', price: 35000, total_quantity: 20 },
            { id: 2, name: 'Сімейний', price: 60000, total_quantity: 5 },
          ],
          new: [{ id: 1, name: 'Дитячий', price: 40000, total_quantity: 20 }],
        },
      ],
      labels,
    )

    expect(lines.map((line) => line.field)).toEqual(['Квитки: Дитячий', 'Квитки: Сімейний'])
    expect(lines[0].before).toMatch(/^350\s₴$/)
    expect(lines[0].after).toMatch(/^400\s₴$/)
    expect(lines[1].after).toBe('—')
  })

  it('compares translations per locale', () => {
    const lines = revisionDiffLines(
      [
        {
          field: 'translations',
          old: [{ locale: 'uk', title: 'Ліпимо чашку', description: 'Опис' }],
          new: [{ locale: 'uk', title: 'Ліпимо чашку з татом', description: 'Опис' }],
        },
      ],
      labels,
    )
    expect(lines).toEqual([
      {
        key: 'title-uk',
        field: 'Назва (uk)',
        before: 'Ліпимо чашку',
        after: 'Ліпимо чашку з татом',
      },
    ])
  })
})
