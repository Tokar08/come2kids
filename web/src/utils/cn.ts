import { extendTailwindMerge } from 'tailwind-merge'

// These mirror the custom (non-default) @theme values in src/index.css.
// Update both together, or tailwind-merge will not dedupe the new tokens.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      shadow: ['elevation-1', 'elevation-2', 'elevation-3', 'focus-ring'],
      font: ['heading'],
      container: ['content'],
    },
  },
})

export function cn(...classes: (string | false | null | undefined)[]): string {
  return twMerge(classes)
}
