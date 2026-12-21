import { useState } from 'react'
import { Image as ImageIcon } from 'lucide-react'
import { cn } from '@/utils'

export interface GalleryImage {
  url: string
  alt: string
}

export interface EventGalleryProps {
  images: GalleryImage[]
  emptyLabel: string
  previewLabel: string
  className?: string
}

const PREVIEW_COUNT = 4

export function EventGallery({ images, emptyLabel, previewLabel, className }: EventGalleryProps) {
  const [selected, setSelected] = useState(0)

  if (images.length === 0) {
    return (
      <div
        className={cn(
          'flex aspect-[16/9] items-center justify-center gap-2 rounded-lg bg-surface-subtle text-ink-400',
          className,
        )}
      >
        <ImageIcon size={24} strokeWidth={2} aria-hidden="true" />
        <span className="text-sm font-medium">{emptyLabel}</span>
      </div>
    )
  }

  const activeIndex = Math.min(selected, images.length - 1)
  const active = images[activeIndex]
  const previews = images.slice(0, PREVIEW_COUNT)

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <img
        src={active.url}
        alt={active.alt}
        className="aspect-[16/9] w-full rounded-lg object-cover"
      />
      {previews.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {previews.map((image, index) => (
            <button
              key={image.url}
              type="button"
              aria-label={`${previewLabel} ${index + 1}`}
              aria-pressed={index === activeIndex}
              onClick={() => setSelected(index)}
              className={cn(
                'cursor-pointer overflow-hidden rounded-md border-2 transition-colors focus-visible:shadow-focus-ring focus-visible:outline-none',
                index === activeIndex ? 'border-brand' : 'border-transparent hover:border-accent',
              )}
            >
              <img src={image.url} alt="" className="aspect-[16/9] w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
