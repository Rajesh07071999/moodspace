import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './app/App'
import { AppErrorBoundary } from './components/common/AppErrorBoundary'
import { captureInstallPrompt, registerServiceWorker } from './pwa/install'
import './index.css'

captureInstallPrompt()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
)

registerServiceWorker()
