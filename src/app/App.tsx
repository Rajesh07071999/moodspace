import { BrowserRouter } from 'react-router-dom'
import { useHydrateApp } from '../hooks/useHydrateApp'
import { useSettingsStore } from '../store/settingsStore'
import { AppRoutes } from './routes'

export default function App() {
  const { ready, error } = useHydrateApp()
  const theme = useSettingsStore((state) => state.theme)

  if (!ready) {
    return (
      <div className="flex h-[100dvh] items-center justify-center bg-[var(--ms-bg)] px-6 text-center text-[var(--ms-ink)]">
        <div>
          <div className="mx-auto h-16 w-16 animate-pulse rounded-full bg-[#ff7eb3]/50" />
          <p className="mt-4 text-sm text-[var(--ms-muted)]">Opening your little world…</p>
        </div>
      </div>
    )
  }

  return (
    <div data-theme={theme} className={theme === 'dawn' ? 'brightness-110' : theme === 'grove' ? 'saturate-125' : ''}>
      {error ? (
        <div className="glass absolute left-1/2 top-4 z-50 -translate-x-1/2 rounded-full px-4 py-2 text-sm">
          {error}
        </div>
      ) : null}
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </div>
  )
}
