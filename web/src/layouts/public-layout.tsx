import type { ReactNode } from 'react'
import { AppFooter, AppHeader } from '@/components'
import { useLocale } from '@/utils'
import { footerCopyright, footerStrings, headerStrings, logoStrings } from './strings'

export interface PublicLayoutProps {
  children: ReactNode
}

export function PublicLayout({ children }: PublicLayoutProps) {
  const { locale } = useLocale()
  const logo = logoStrings[locale]
  const header = headerStrings[locale]
  const footer = footerStrings[locale]

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader
        logoAriaLabel={logo.ariaLabel}
        logoInkText={logo.inkText}
        logoVioletText={logo.violetText}
        {...header}
      />
      <main className="mx-auto w-full max-w-content flex-1">{children}</main>
      <AppFooter
        logoAriaLabel={logo.ariaLabel}
        logoInkText={logo.inkText}
        logoVioletText={logo.violetText}
        brandDescription={footer.brandDescription}
        sections={footer.sections}
        copyright={footerCopyright[locale](new Date().getFullYear())}
      />
    </div>
  )
}
