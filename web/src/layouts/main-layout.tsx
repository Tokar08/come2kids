import { Outlet } from 'react-router-dom'
import { AppFooter, AppHeader } from '@/components'

export function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <AppFooter />
    </div>
  )
}
