import logo from '@/assets/come2kids-logo.svg'
import { HeaderActions } from '@/components/header-actions'
import { HeaderNav } from '@/components/header-nav'

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 h-[88px] border-b-2 border-ink-200 bg-surface">
      <div className="mx-auto flex h-full max-w-[1440px] items-center gap-12 px-[120px] py-4">
        <img src={logo} alt="Come2Kids" className="h-8 w-auto" />
        <HeaderNav />
        <HeaderActions />
      </div>
    </header>
  )
}
