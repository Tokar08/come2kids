import { BrowserRouter } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/context'
import { AppRouter } from '@/routes'

function AppContent() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface text-ink-600">
        Завантаження...
      </div>
    )
  }

  return <AppRouter user={user} />
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  )
}
