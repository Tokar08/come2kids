import { expect, test } from '@playwright/test'
import { AppPage } from '../pages/app.page'

test('switching locale persists it and updates html[lang]', async ({ page }) => {
  const app = new AppPage(page)
  const html = page.locator('html')
  const storedLocale = () => page.evaluate(() => localStorage.getItem('locale'))

  await app.goto('/')
  // Fresh context: no stored choice, so the app starts in its default locale.
  await expect(html).toHaveAttribute('lang', 'uk')

  await app.switchLocale('en')
  await expect(html).toHaveAttribute('lang', 'en')
  await expect.poll(storedLocale).toBe('en')

  await app.switchLocale('uk')
  await expect(html).toHaveAttribute('lang', 'uk')
  await expect.poll(storedLocale).toBe('uk')
})
