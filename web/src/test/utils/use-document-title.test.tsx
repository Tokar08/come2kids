import { render } from '@testing-library/react'
import {
  DEFAULT_DOCUMENT_TITLE,
  formatDocumentTitle,
  useDocumentTitle,
  type UseDocumentTitleOptions,
} from '@/utils'

interface TitleHarnessProps {
  title?: string | null
  options?: UseDocumentTitleOptions
}

function TitleHarness({ title, options }: TitleHarnessProps) {
  useDocumentTitle(title, options)
  return null
}

describe('formatDocumentTitle', () => {
  it('appends the default brand suffix to a page title', () => {
    expect(formatDocumentTitle('Події')).toBe(`Події — ${DEFAULT_DOCUMENT_TITLE}`)
  })

  it('falls back to the default title when the title is blank or missing', () => {
    expect(formatDocumentTitle('')).toBe(DEFAULT_DOCUMENT_TITLE)
    expect(formatDocumentTitle('   ')).toBe(DEFAULT_DOCUMENT_TITLE)
    expect(formatDocumentTitle(null)).toBe(DEFAULT_DOCUMENT_TITLE)
    expect(formatDocumentTitle(undefined)).toBe(DEFAULT_DOCUMENT_TITLE)
  })

  it('does not duplicate the suffix when the title already matches it', () => {
    expect(formatDocumentTitle(DEFAULT_DOCUMENT_TITLE)).toBe(DEFAULT_DOCUMENT_TITLE)
  })

  it('supports a custom suffix or omitting the suffix', () => {
    expect(formatDocumentTitle('Організація', 'Кабінет')).toBe('Організація — Кабінет')
    expect(formatDocumentTitle('Організація', null)).toBe('Організація')
    expect(formatDocumentTitle('Організація', '')).toBe('Організація')
  })
})

describe('useDocumentTitle', () => {
  beforeEach(() => {
    document.title = DEFAULT_DOCUMENT_TITLE
  })

  it('sets document.title on mount and restores the previous title on unmount', () => {
    document.title = 'Initial Title'

    const { unmount } = render(<TitleHarness title="Мої квитки" />)
    expect(document.title).toBe('Мої квитки — Come2Kids')

    unmount()
    expect(document.title).toBe('Initial Title')
  })

  it('updates document.title reactively and still restores the original title on unmount', () => {
    document.title = 'Come2Kids'

    const { rerender, unmount } = render(<TitleHarness title="Профіль" />)
    expect(document.title).toBe('Профіль — Come2Kids')

    rerender(<TitleHarness title="Profile" />)
    expect(document.title).toBe('Profile — Come2Kids')

    unmount()
    expect(document.title).toBe('Come2Kids')
  })

  it('keeps the updated title on unmount when restoreOnUnmount is false', () => {
    document.title = 'Come2Kids'

    const { unmount } = render(
      <TitleHarness title="Каталог подій" options={{ restoreOnUnmount: false }} />,
    )
    expect(document.title).toBe('Каталог подій — Come2Kids')

    unmount()
    expect(document.title).toBe('Каталог подій — Come2Kids')
  })
})
