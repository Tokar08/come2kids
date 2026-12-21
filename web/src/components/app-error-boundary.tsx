import { Component, type ErrorInfo, type ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button, EmptyState } from './ui'

export interface ErrorBoundaryFallbackProps {
  error: Error
  resetError: () => void
  goHome: () => void
}

export interface AppErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode | ((props: ErrorBoundaryFallbackProps) => ReactNode)
  onError?: (error: Error, errorInfo: ErrorInfo) => void
  onReset?: () => void
  onGoHome?: () => void
}

interface AppErrorBoundaryState {
  error: Error | null
}

function DefaultErrorFallback({
  resetError,
  goHome,
}: Pick<ErrorBoundaryFallbackProps, 'resetError' | 'goHome'>) {
  const { t } = useTranslation()

  return (
    <div
      role="alert"
      className="flex min-h-screen items-center justify-center bg-bg-page px-4 py-12"
    >
      <EmptyState
        icon={<TriangleAlert />}
        title={t('errorBoundary.title')}
        description={t('errorBoundary.description')}
        action={
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" size="m" onClick={resetError}>
              {t('errorBoundary.retry')}
            </Button>
            <Button variant="secondary" size="m" onClick={goHome}>
              {t('errorBoundary.goHome')}
            </Button>
          </div>
        }
      />
    </div>
  )
}

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.props.onError?.(error, errorInfo)
  }

  private handleReset = (): void => {
    this.setState({ error: null })
    this.props.onReset?.()
  }

  private handleGoHome = (): void => {
    this.setState({ error: null })
    if (this.props.onGoHome) {
      this.props.onGoHome()
      return
    }
    window.location.assign('/')
  }

  render(): ReactNode {
    const { error } = this.state
    const { children, fallback } = this.props

    if (!error) {
      return children
    }

    if (typeof fallback === 'function') {
      return fallback({
        error,
        resetError: this.handleReset,
        goHome: this.handleGoHome,
      })
    }

    if (fallback !== undefined) {
      return fallback
    }

    return <DefaultErrorFallback resetError={this.handleReset} goHome={this.handleGoHome} />
  }
}
