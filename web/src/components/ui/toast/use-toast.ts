import { useContext } from 'react'

import { ToastContext } from './toast-context'
import type { ToastContextValue } from './toast-context'

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)

  if (!context) {
    throw new Error(
      'useToast must be used within a <ToastProvider>. Wrap your app (see src/main.tsx) in <ToastProvider>.',
    )
  }

  return context
}
