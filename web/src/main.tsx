import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from '@/app'
import { ToastProvider } from '@/components'
import '@/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* TODO(i18n): replace the hardcoded close label with a translated string */}
    <ToastProvider closeLabel="Закрити">
      <App />
    </ToastProvider>
  </StrictMode>,
)
