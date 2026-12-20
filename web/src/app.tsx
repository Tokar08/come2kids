import { BrowserRouter } from 'react-router-dom'
import { AppErrorBoundary } from '@/components'
import { AuthProvider, useAuth } from '@/context'
import { AppRouter } from '@/routes'

function AppContent() {
  const { user, isLoading, sessionError, retrySession } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface text-ink-600">
        Завантаження...
      </div>
    )
  }

  return (
    <>
      {sessionError && (
        <div
          role="alert"
          className="flex items-center justify-center gap-3 border-b border-cream-300 bg-cream-100 px-4 py-2 text-sm text-ink-600"
        >
          <span>{sessionError}</span>
          <button
            type="button"
            onClick={retrySession}
            className="font-semibold underline hover:opacity-80"
          >
            Спробувати ще раз
          </button>
        </div>
      )}
      <AppRouter user={user} />
    </>
  )
}

export default function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </BrowserRouter>
    </AppErrorBoundary>
  )
}
