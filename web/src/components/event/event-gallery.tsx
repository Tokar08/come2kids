import { useState } from 'react'
import { Image as ImageIcon } from 'lucide-react'
import { cn } from '@/utils'

export interface EventGalleryImage {
  url: string
  alt: string
}

export interface EventGalleryProps {
  images: EventGalleryImage[]
  emptyLabel: string
  previewLabel: string
  className?: string
}

const THUMB_SLOTS = [0, 1, 2, 3]

export function EventGallery({ images, emptyLabel, previewLabel, className }: EventGalleryProps) {
  const [active, setActive] = useState(0)
  const current = images[active] ?? images[0] ?? null

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div className="aspect-[16/9] w-full overflow-hidden rounded-lg bg-brand-subtle">
        {current ? (
          <img src={current.url} alt={current.alt} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <ImageIcon size={40} strokeWidth={2} aria-hidden="true" className="text-brand" />
            <span className="sr-only">{emptyLabel}</span>
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-4">
          {images.slice(0, 4).map((image, slot) => (
            <button
              key={slot}
              type="button"
              aria-label={`${previewLabel} ${slot + 1}`}
              aria-pressed={slot === active}
              onClick={() => setActive(slot)}
              className={cn(
                'cursor-pointer overflow-hidden rounded-md border-2 transition-colors focus-visible:shadow-focus-ring focus-visible:outline-none',
                slot === active ? 'border-brand' : 'border-transparent hover:border-accent',
              )}
            >
              <img src={image.url} alt="" className="aspect-[4/3] w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      {images.length === 0 && (
        <div className="grid grid-cols-4 gap-4">
          {THUMB_SLOTS.map((slot) => (
            <div
              key={slot}
              aria-hidden="true"
              className="flex aspect-[4/3] items-center justify-center rounded-lg bg-brand-subtle"
            >
              <ImageIcon size={24} strokeWidth={2} className="text-brand" />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
