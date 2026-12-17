import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { ClockBadge } from '../../components/common/ClockBadge'
import { GlassPanel } from '../../components/common/GlassPanel'
import { MoodGlyph } from '../../components/common/MoodGlyph'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useMoodStore } from '../../store/moodStore'
import { useSettingsStore } from '../../store/settingsStore'
import { useUiStore } from '../../store/uiStore'
import { useWorldStore } from '../../store/worldStore'
import type { MoodId } from '../../types'
import { ALL_MOODS, MOOD_COPY } from '../../utils/moodConfig'

export function MoodPage() {
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const record = useMoodStore((state) => state.record)
  const refreshProgress = useSettingsStore((state) => state.refreshProgress)
  const reducePref = useSettingsStore((state) => state.reduceMotion)
  const transitionTo = useWorldStore((state) => state.transitionTo)
  const setSuccessMood = useUiStore((state) => state.setSuccessMood)
  const showToast = useUiStore((state) => state.showToast)

  const [selected, setSelected] = useState<MoodId>('happy')
  const [intensity, setIntensity] = useState(3)
  const [tags, setTags] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const copy = MOOD_COPY[selected]
  const tagOptions = useMemo(() => copy.tags, [copy])

  const toggleTag = (tag: string) => {
    setTags((current) => (current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]))
  }

  const confirm = async () => {
    setSaving(true)
    setError(null)
    try {
      await record({ mood: selected, intensity, tags })
      await transitionTo(selected, reduceMotion || reducePref)
      await refreshProgress()
      setSuccessMood(copy.label)
      navigate('/')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save this feeling.')
      showToast('Could not save this feeling.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="app-scroll pointer-events-auto h-full px-4 pb-[calc(160px+var(--safe-bottom))] pt-[max(18px,var(--safe-top))] md:px-8 md:pt-28">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--ms-accent)]">Mood check-in</p>
          <ClockBadge compact />
        </div>

        <h1 className="mt-5 text-center text-[28px] font-bold leading-tight min-[390px]:text-[32px]">
          What’s your mood right now?
        </h1>

        <div className="mt-6 grid grid-cols-5 items-end gap-1">
          {ALL_MOODS.map((mood) => {
            const active = selected === mood.id
            return (
              <motion.button
                key={mood.id}
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  setSelected(mood.id)
                  setTags([])
                }}
                className={`flex flex-col items-center ${active ? 'z-10' : ''}`}
              >
                <motion.span
                  animate={active && !reduceMotion ? { y: [0, -8, 0], rotate: [-3, 3, -3] } : { y: 0, rotate: 0 }}
                  transition={{ duration: 1.6, repeat: active && !reduceMotion ? Infinity : 0 }}
                  className={`sticker ${active ? 'h-[68px] w-[68px] min-[390px]:h-24 min-[390px]:w-24' : 'h-12 w-12 min-[390px]:h-16 min-[390px]:w-16'}`}
                >
                  <MoodGlyph mood={mood.id} />
                </motion.span>
                <span className="mt-2 text-[12px] font-bold">{mood.label}</span>
              </motion.button>
            )
          })}
        </div>

        <p className="mt-4 text-center text-[15px] leading-6 text-[var(--ms-muted)]">{copy.description}</p>

        <GlassPanel className="mt-6 p-5">
          <h2 className="text-lg font-semibold">How strongly are you feeling this?</h2>
          <div className="mt-5 flex h-36 items-end justify-center gap-3">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                onClick={() => setIntensity(value)}
                className="flex h-full w-10 flex-col items-center justify-end"
                aria-label={`Intensity ${value}`}
              >
                <span className="flex h-full w-full items-end rounded-full bg-[#ffe0ee]">
                  <span
                    className="w-full rounded-full"
                    style={{
                      height: `${28 + value * 14}%`,
                      background:
                        intensity >= value
                          ? 'linear-gradient(180deg,#ffb3d4,#ff4f9a)'
                          : '#ffd0e4',
                    }}
                  />
                </span>
                <span className="mt-2 text-xs font-semibold">{value}</span>
              </button>
            ))}
          </div>

          <p className="mt-5 text-sm text-[var(--ms-muted)]">Optional notes for this feeling</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {tagOptions.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`touch-target rounded-full px-4 text-sm ${
                  tags.includes(tag) ? 'bg-[#ffb3d4] text-[var(--ms-ink)]' : 'bg-white/80'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
          {error ? <p className="mt-4 text-sm text-[#c45b86]">{error}</p> : null}
        </GlassPanel>

        <Button className="mt-5 h-14 w-full text-base" disabled={saving} onClick={() => void confirm()}>
          {saving ? 'Saving…' : 'Note Mood'}
        </Button>
      </div>
    </div>
  )
}
