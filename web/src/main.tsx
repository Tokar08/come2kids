import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from '@/app'
import { QueryProvider } from '@/api/query/provider'
import { ToastProvider } from '@/components'
import { I18nProvider } from '@/i18n'
import '@/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <QueryProvider>
        {/* TODO(i18n): pass a translated close label once toasts are wired to i18n */}
        <ToastProvider closeLabel="Закрити">
          <App />
        </ToastProvider>
      </QueryProvider>
    </I18nProvider>
  </StrictMode>,
)
