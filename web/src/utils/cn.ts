import { extendTailwindMerge } from 'tailwind-merge'

// Figma text styles, defined as `@utility typo-*` in src/index.css (design tokens, task 1.1).
const TYPO_STYLES = [
  'display-xl',
  'display-l',
  'h1',
  'h2',
  'h3',
  'h4',
  'button-l',
  'button-m',
  'button-s',
  'body-l',
  'body-m',
  'body-s',
  'label-l',
  'label-m',
  'label-s',
  'caption',
  'overline',
]

// These mirror the custom (non-default) @theme values and utilities in src/index.css.
// Update both together, or tailwind-merge will not dedupe the new tokens.
const twMerge = extendTailwindMerge<'typo'>({
  override: {
    conflictingClassGroups: {
      // In Tailwind v4 an explicit `leading-*` beats the line height of `text-*` whatever
      // the order, so a plain `text-sm` must not drop it (e.g. `text-base leading-normal`
      // + className `text-sm`). `text-sm/6` still replaces `leading-*` through the
      // default conflictingClassGroupModifiers.
      'font-size': [],
    },
  },
  extend: {
    theme: {
      shadow: ['elevation-1', 'elevation-2', 'elevation-3', 'focus-ring'],
      font: ['heading', 'logo'],
      container: ['content'],
    },
    classGroups: {
      typo: [{ typo: TYPO_STYLES }],
    },
    conflictingClassGroups: {
      // A text style sets family, size, weight, line height and tracking at once,
      // so it replaces any of those set earlier.
      typo: ['font-family', 'font-size', 'font-weight', 'leading', 'tracking'],
    },
  },
})

export function cn(...classes: (string | false | null | undefined)[]): string {
  return twMerge(classes)
}
