import { Outlet } from 'react-router-dom'
import { AppFooter } from '@/components'

export function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1">
        <Outlet />
      </main>
      <AppFooter />
    </div>
  )
}
