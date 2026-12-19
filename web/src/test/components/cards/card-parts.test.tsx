import { render } from '@testing-library/react'

import {
  BuildingIcon,
  CalendarIcon,
  MapPinIcon,
  StarFilledIcon,
} from '@/components/cards/card-parts'

// Path data from lucide-react 1.94.0 (dist/esm/icons/*.mjs).
const LUCIDE = {
  calendar: [
    'path:d=M8 2v3',
    'path:d=M16 2v3',
    'rect:x=3,y=3,width=18,height=18,rx=2',
    'path:d=M3 9h18',
  ],
  mapPin: [
    'path:d=M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0',
    'circle:cx=12,cy=10,r=3',
  ],
  building: [
    'path:d=M12 10h.01',
    'path:d=M12 14h.01',
    'path:d=M12 6h.01',
    'path:d=M16 10h.01',
    'path:d=M16 14h.01',
    'path:d=M16 6h.01',
    'path:d=M8 10h.01',
    'path:d=M8 14h.01',
    'path:d=M8 6h.01',
    'path:d=M9 22v-3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3',
    'rect:x=4,y=2,width=16,height=20,rx=2',
  ],
  star: [
    'path:d=M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z',
  ],
}

function serialize(svg: SVGSVGElement): string[] {
  return Array.from(svg.children).map(
    (node) =>
      `${node.tagName}:${Array.from(node.attributes)
        .map((attr) => `${attr.name}=${attr.value}`)
        .join(',')}`,
  )
}

describe('card icons', () => {
  it.each([
    ['calendar', CalendarIcon, LUCIDE.calendar],
    ['map-pin', MapPinIcon, LUCIDE.mapPin],
    ['building', BuildingIcon, LUCIDE.building],
    ['star', StarFilledIcon, LUCIDE.star],
  ])('%s matches lucide 1.94.0 and is decorative', (_, Icon, expected) => {
    const { container } = render(<Icon />)
    const svg = container.querySelector('svg')!

    expect(serialize(svg)).toEqual(expected)
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('viewBox', '0 0 24 24')
    expect(svg).toHaveAttribute('stroke', 'currentColor')
    expect(svg).toHaveAttribute('stroke-width', '2')
    expect(svg).toHaveClass('size-4.5')
  })

  it('colours meta icons muted and the star accent-filled', () => {
    const { container } = render(
      <>
        <CalendarIcon />
        <StarFilledIcon />
      </>,
    )
    const [calendar, star] = Array.from(container.querySelectorAll('svg'))

    expect(calendar).toHaveClass('text-icon-muted')
    expect(star).toHaveClass('fill-icon-accent', 'text-icon-accent')
  })
})
