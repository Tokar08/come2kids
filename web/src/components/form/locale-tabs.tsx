import { useId, useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'

import '@/i18n'
import type { PreferredLocale } from '@/types'
import { cn } from '@/utils'

const LOCALES: readonly PreferredLocale[] = ['uk', 'en']

export interface LocaleTabsProps {
  /** Base id used to generate predictable tab ids (`${id}-tab-${locale}`) for `aria-labelledby` on tabpanels. */
  id?: string
  value: PreferredLocale
  onChange: (locale: PreferredLocale) => void
  errors?: Partial<Record<PreferredLocale, boolean>>
  disabled?: boolean
  label?: string
  /**
   * Returns the `id` of the `role="tabpanel"` controlled by each locale tab (wired to `aria-controls`).
   * Consumers should render a `role="tabpanel"` with that `id` and `aria-labelledby={`${id}-tab-${locale}`}`.
   */
  getPanelId?: (locale: PreferredLocale) => string
  className?: string
}

export function LocaleTabs({
  id,
  value,
  onChange,
  errors,
  disabled = false,
  label,
  getPanelId,
  className,
}: LocaleTabsProps) {
  const { t } = useTranslation()
  const generatedId = useId()
  const baseId = id ?? generatedId
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (disabled) return

    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % LOCALES.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + LOCALES.length) % LOCALES.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = LOCALES.length - 1
    }

    if (nextIndex !== null) {
      event.preventDefault()
      onChange(LOCALES[nextIndex])
      tabRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <>
      <div
        role="tablist"
        aria-label={label ?? t('locale.switchLabel')}
        className={cn(
          'inline-flex items-center rounded-full bg-surface-subtle p-1',
          disabled && 'opacity-60',
          className,
        )}
      >
        {LOCALES.map((locale, index) => {
          const isSelected = locale === value
          const hasError = Boolean(errors?.[locale])
          const errorId = `${baseId}-${locale}-error`

          return (
            <button
              key={locale}
              id={`${baseId}-tab-${locale}`}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={getPanelId?.(locale)}
              aria-describedby={hasError ? errorId : undefined}
              tabIndex={isSelected ? 0 : -1}
              disabled={disabled}
              onClick={() => onChange(locale)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border-2 px-5 py-2 text-base font-semibold leading-[1.4] transition-colors',
                'focus-visible:shadow-focus-ring focus-visible:outline-none',
                disabled ? 'cursor-not-allowed' : 'cursor-pointer',
                isSelected
                  ? 'border-ink-900 bg-surface text-ink-900'
                  : 'border-transparent bg-transparent text-ink-600 hover:text-ink-900',
              )}
            >
              <span>{t(`locale.${locale}`)}</span>
              {hasError && (
                <span
                  data-testid={`locale-tab-error-${locale}`}
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full bg-danger"
                />
              )}
            </button>
          )
        })}
      </div>

      {LOCALES.filter((locale) => errors?.[locale]).map((locale) => (
        <span key={locale} id={`${baseId}-${locale}-error`} className="sr-only">
          {t('form.localeTabError')}
        </span>
      ))}
    </>
  )
}
