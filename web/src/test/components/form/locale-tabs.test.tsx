import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { LocaleTabs } from '@/components'
import type { PreferredLocale } from '@/types'

describe('LocaleTabs', () => {
  it('renders uk and en tabs and switches locale on click', () => {
    const handleChange = jest.fn()
    render(<LocaleTabs value="uk" onChange={handleChange} />)

    const ukTab = screen.getByRole('tab', { name: 'Українська' })
    const enTab = screen.getByRole('tab', { name: 'English' })

    expect(ukTab).toHaveAttribute('aria-selected', 'true')
    expect(enTab).toHaveAttribute('aria-selected', 'false')

    fireEvent.click(enTab)
    expect(handleChange).toHaveBeenCalledWith('en')
  })

  it('displays error indicator dot and exposes localized description via aria-describedby', () => {
    render(<LocaleTabs value="uk" onChange={() => {}} errors={{ en: true }} />)

    expect(screen.queryByTestId('locale-tab-error-uk')).not.toBeInTheDocument()
    expect(screen.getByTestId('locale-tab-error-en')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'English' })).toHaveAccessibleDescription(
      'Помилка у цій мовній версії',
    )
  })

  it('moves focus on successive arrow presses and ignores keys when disabled', () => {
    function ControlledTabs() {
      const [value, setValue] = useState<PreferredLocale>('uk')
      return <LocaleTabs value={value} onChange={setValue} />
    }

    render(<ControlledTabs />)
    const ukTab = screen.getByRole('tab', { name: 'Українська' })
    const enTab = screen.getByRole('tab', { name: 'English' })

    ukTab.focus()
    fireEvent.keyDown(ukTab, { key: 'ArrowRight' })
    expect(enTab).toHaveAttribute('aria-selected', 'true')
    expect(enTab).toHaveFocus()

    fireEvent.keyDown(enTab, { key: 'ArrowRight' })
    expect(ukTab).toHaveAttribute('aria-selected', 'true')
    expect(ukTab).toHaveFocus()

    const handleDisabledChange = jest.fn()
    render(<LocaleTabs value="uk" onChange={handleDisabledChange} disabled label="Disabled tabs" />)
    const disabledUkTab = screen.getAllByRole('tab', { name: 'Українська' })[1]
    fireEvent.keyDown(disabledUkTab, { key: 'ArrowRight' })
    expect(handleDisabledChange).not.toHaveBeenCalled()
  })

  it('links tabs to tabpanels via id and getPanelId', () => {
    render(
      <LocaleTabs
        id="event-locale"
        value="uk"
        onChange={() => {}}
        getPanelId={(locale) => `event-panel-${locale}`}
      />,
    )

    const ukTab = screen.getByRole('tab', { name: 'Українська' })
    const enTab = screen.getByRole('tab', { name: 'English' })

    expect(ukTab).toHaveAttribute('id', 'event-locale-tab-uk')
    expect(ukTab).toHaveAttribute('aria-controls', 'event-panel-uk')
    expect(enTab).toHaveAttribute('id', 'event-locale-tab-en')
    expect(enTab).toHaveAttribute('aria-controls', 'event-panel-en')
  })
})
