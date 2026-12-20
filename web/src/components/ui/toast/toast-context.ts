import { createContext } from 'react'
import type { ReactNode } from 'react'

import type { ToastTone } from './toast'

export interface ToastOptions {
  tone: ToastTone
  message: ReactNode
  /**
   * Auto-dismiss delay in ms. Defaults to `DEFAULT_TOAST_DURATION` (3000, Figma "After delay").
   * Pass `Infinity` for a sticky toast that stays until closed or dismissed.
   */
  duration?: number
}

export interface ToastContextValue {
  /** Shows a toast and returns its id. */
  toast: (options: ToastOptions) => string
  /** Removes the toast with this id; no-op if it is already gone. */
  dismiss: (id: string) => void
}

export const DEFAULT_TOAST_DURATION = 3000

/** Visible toast limit: when exceeded, the oldest toast is removed. */
export const DEFAULT_TOAST_LIMIT = 3

export const ToastContext = createContext<ToastContextValue | null>(null)
