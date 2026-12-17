import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { ClockBadge } from '../../components/common/ClockBadge'
import { GlassPanel } from '../../components/common/GlassPanel'
import { MoodGlyph } from '../../components/common/MoodGlyph'
import { listJournalEntries } from '../../database/journalRepository'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useNow } from '../../hooks/useNow'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useMoodStore } from '../../store/moodStore'
import { useSettingsStore } from '../../store/settingsStore'
import { greetingFor, greetingMark, startOfWeek, toDateKey } from '../../utils/dates'
import { ALL_MOODS, MOOD_COPY } from '../../utils/moodConfig'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function HomePage() {
  const navigate = useNavigate()
  const desktop = useMediaQuery('(min-width: 960px)')
  const narrow = useMediaQuery('(max-width: 389px)')
  const reduceMotion = useReducedMotion()
  const now = useNow(30_000)
  const current = useMoodStore((state) => state.current)
  const entries = useMoodStore((state) => state.entries)
  const displayName = useSettingsStore((state) => state.displayName)
  const avatarHue = useSettingsStore((state) => state.avatarHue)
  const [reflected, setReflected] = useState(false)
  const today = toDateKey()
  const mood = current?.mood ?? 'calm'
  const copy = MOOD_COPY[mood]

  useEffect(() => {
    void listJournalEntries().then((rows) => {
      setReflected(rows.some((entry) => entry.dateKey === today && !entry.draft && entry.body.trim()))
    })
  }, [today])

  const week = useMemo(() => {
    const start = startOfWeek(now)
    const byDate = new Map<string, typeof mood>()
    for (const entry of [...entries].reverse()) byDate.set(entry.dateKey, entry.mood)
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start)
      date.setDate(start.getDate() + index)
      const key = toDateKey(date)
      return { key, label: WEEKDAYS[index], mood: byDate.get(key) ?? null }
    })
  }, [entries, now])

  return (
    <div className="pointer-events-none relative flex h-full flex-col">
      <div className="safe-top flex items-start justify-between gap-2 px-3 pt-3 min-[390px]:gap-3 min-[390px]:px-4 md:px-8 md:pt-24">
        <div className="flex min-w-0 flex-1 items-center gap-2 min-[390px]:gap-3">
          <div
            className="h-11 w-11 shrink-0 rounded-full border-2 border-white shadow-[0_8px_20px_rgba(255,79,154,0.2)] min-[390px]:h-12 min-[390px]:w-12"
            style={{
              background: `radial-gradient(circle at 35% 30%, #fff7ea, hsl(${avatarHue} 70% 78%))`,
            }}
          />
          <div className="glass min-w-0 rounded-[22px] px-3 py-2">
            <p className="truncate text-[13px] font-medium text-[var(--ms-muted)]">
              {narrow ? greetingFor(now).replace('Good ', '') : `${greetingMark(now)} ${greetingFor(now)}`}
            </p>
            <p className="truncate text-[15px] font-bold">{displayName}</p>
          </div>
        </div>
        <div className="pointer-events-auto shrink-0">
          <ClockBadge compact={narrow} />
        </div>
      </div>

      <div className="app-scroll pointer-events-auto mt-auto max-h-[calc(100dvh-84px)] px-3 pb-[calc(132px+var(--safe-bottom))] min-[390px]:px-4 md:max-h-none md:overflow-visible md:px-8 md:pb-10">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className={`pointer-events-auto ${desktop ? 'max-w-md' : ''}`}
        >
          <GlassPanel className="p-4">
            <h1 className="text-[26px] font-bold leading-[1.15] md:text-[32px]">
              What’s your current mood now?
            </h1>
            <p className="mt-2 text-[15px] leading-6 text-[var(--ms-muted)]">
              Every feeling has a place in your little world.
            </p>

            <div className="mt-4 grid grid-cols-5 gap-1.5">
              {ALL_MOODS.map((item, index) => (
                <motion.button
                  key={item.id}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => navigate('/mood')}
                  className="flex flex-col items-center"
                >
                  <span
                    className={`sticker h-12 w-12 min-[390px]:h-[60px] min-[390px]:w-[60px] ${reduceMotion ? '' : index % 2 === 0 ? 'sticker-bounce' : 'sticker-wiggle'}`}
                    style={{ animationDelay: `${index * 0.12}s` }}
                  >
                    <MoodGlyph mood={item.id} />
                  </span>
                  <span className="mt-1 text-[10px] font-bold min-[390px]:text-[12px]">{item.label}</span>
                </motion.button>
              ))}
            </div>

            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[15px] font-bold">Daily Mood Tracker</p>
                <button className="touch-target inline-flex items-center text-[13px] font-bold text-[var(--ms-accent)]" onClick={() => navigate('/history')}>
                  See activity
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {week.map((day) => (
                  <button
                    key={day.key}
                    onClick={() => navigate('/history')}
                    className="flex flex-col items-center gap-1"
                  >
                    <span className="flex h-12 w-full items-center justify-center rounded-2xl bg-white/80">
                      {day.mood ? (
                        <span className="sticker h-9 w-9">
                          <MoodGlyph mood={day.mood} />
                        </span>
                      ) : (
                        <span className="text-[13px] font-semibold text-[var(--ms-muted)]">—</span>
                      )}
                    </span>
                    <span className="text-[11px] font-semibold text-[var(--ms-muted)]">{day.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-[22px] bg-white/80 px-3 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="sticker h-12 w-12 shrink-0">
                  <MoodGlyph mood={mood} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-bold">{current ? copy.label : 'Unrecorded'}</p>
                  <p className="truncate text-[13px] text-[var(--ms-muted)]">
                    {reflected ? 'A journal page is waiting' : 'Reflection still open today'}
                  </p>
                </div>
              </div>
              <span className="text-[15px] font-bold text-[var(--ms-accent)]">
                {current ? `${current.intensity * 20}%` : '—'}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Button className="w-full sm:flex-1" onClick={() => navigate('/mood')}>
                <Sparkles size={16} />
                Note Mood
              </Button>
              <Button tone="soft" className="w-full sm:flex-1" onClick={() => navigate('/journal')}>
                Open journal
              </Button>
            </div>
            <Button tone="ghost" className="mt-2 w-full" onClick={() => navigate('/ai/companion')}>
              Talk with Lumen
            </Button>
          </GlassPanel>
          <p className="mt-3 hidden text-center text-[12px] text-[var(--ms-muted)] min-[390px]:block md:text-left">
            Drag to look around. Pinch or scroll to come closer.
          </p>
        </motion.div>
      </div>
    </div>
  )
}
