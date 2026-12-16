import { fireEvent, render, screen } from '@testing-library/react'
import { LocaleMenu } from '@/components'

describe('LocaleMenu', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.lang = ''
  })

  it('defaults to uk and sets the document language', () => {
    render(<LocaleMenu />)

    expect(screen.getByRole('button', { name: 'uk' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('uk')
  })

  it('persists the selected locale and updates the document language', () => {
    render(<LocaleMenu />)
    fireEvent.click(screen.getByRole('button', { name: 'uk' }))

    fireEvent.click(screen.getByRole('menuitem', { name: 'en' }))

    expect(localStorage.getItem('locale')).toBe('en')
    expect(document.documentElement.lang).toBe('en')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'en' })).toBeInTheDocument()
  })

  it('restores the stored locale on mount', () => {
    localStorage.setItem('locale', 'en')

    render(<LocaleMenu />)

    expect(screen.getByRole('button', { name: 'en' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
  })

  it('falls back to uk for an unsupported stored locale', () => {
    localStorage.setItem('locale', 'fr')

    render(<LocaleMenu />)

    expect(screen.getByRole('button', { name: 'uk' })).toBeInTheDocument()
  })

  it('closes on Escape and returns focus to the button', () => {
    render(<LocaleMenu />)
    const button = screen.getByRole('button', { name: 'uk' })
    fireEvent.click(button)

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(button).toHaveFocus()
  })
})
