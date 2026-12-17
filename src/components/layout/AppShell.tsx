import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useMoodStore } from '../../store/moodStore'
import { useSettingsStore } from '../../store/settingsStore'
import { useUiStore } from '../../store/uiStore'
import { playMoodAtmosphere, stopAtmosphere } from '../../utils/audio'
import { AppNav } from '../navigation/AppNav'
import { BottomSheet } from '../common/BottomSheet'
import { Button } from '../common/Button'

const WorldCanvas = lazy(() =>
  import('../../three/WorldCanvas').then((module) => ({ default: module.WorldCanvas })),
)

export function AppShell() {
  const location = useLocation()
  const desktop = useMediaQuery('(min-width: 960px)')
  const reduceMotion = useReducedMotion()
  const home = location.pathname === '/'
  const showWorld = home || desktop
  const soundEnabled = useSettingsStore((state) => state.soundEnabled)
  const currentMood = useMoodStore((state) => state.current?.mood ?? 'calm')
  const toast = useUiStore((state) => state.toast)
  const clearToast = useUiStore((state) => state.clearToast)
  const sheet = useUiStore((state) => state.sheet)
  const closeSheet = useUiStore((state) => state.closeSheet)
  const successMood = useUiStore((state) => state.successMood)
  const setSuccessMood = useUiStore((state) => state.setSuccessMood)

  useEffect(() => {
    void playMoodAtmosphere(currentMood, soundEnabled)
    return () => stopAtmosphere()
  }, [currentMood, soundEnabled])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => clearToast(), 2400)
    return () => window.clearTimeout(timer)
  }, [clearToast, toast])

  return (
    <div className="safe-x relative h-[100dvh] w-full overflow-hidden bg-[var(--ms-bg)] text-[var(--ms-ink)]">
      {showWorld ? (
        <Suspense fallback={<div className="absolute inset-0 bg-[var(--ms-bg)]" />}>
          <WorldCanvas interactive={home} dimmed={!home} />
        </Suspense>
      ) : (
        <div className="absolute inset-0 bg-[var(--ms-bg)]" />
      )}
      <div className="pointer-events-none relative z-10 h-full">
        <AppNav />
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            className="h-full"
            initial={reduceMotion || !desktop ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion || !desktop ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {successMood ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#3a1830]/25 px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="glass max-w-sm rounded-[32px] px-6 py-8 text-center"
              initial={{ scale: 0.92, y: 16 }}
              animate={{ scale: 1, y: 0 }}
            >
              <p className="text-sm uppercase tracking-[0.2em] text-[var(--ms-accent)]">Held with care</p>
              <h2 className="mt-3 text-2xl font-semibold">{successMood} is welcome here.</h2>
              <p className="mt-3 text-sm leading-6 text-[var(--ms-muted)]">
                Your world is changing slowly, the way feelings do.
              </p>
              <Button className="mt-6 w-full" onClick={() => setSuccessMood(null)}>
                Return to the island
              </Button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <BottomSheet
        open={sheet === 'data-delete'}
        title="Delete everything?"
        onClose={closeSheet}
      >
        <p className="text-sm leading-6 text-[var(--ms-muted)]">
          This removes moods, journal pages, decorations, and settings from this device. It cannot be
          undone.
        </p>
      </BottomSheet>

      {toast ? (
        <div
          className={`glass pointer-events-none fixed left-1/2 z-50 -translate-x-1/2 rounded-full px-4 py-2 text-sm ${
            desktop ? 'bottom-8' : 'bottom-[calc(88px+var(--safe-bottom))]'
          }`}
        >
          {toast}
        </div>
      ) : null}
    </div>
  )
}
