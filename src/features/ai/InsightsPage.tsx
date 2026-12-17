import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { observeMoodInsights } from '../../ai/insights'
import { insightPrompt } from '../../ai/prompts'
import { generateLocal } from '../../ai/runtime'
import { Button } from '../../components/common/Button'
import { ClockBadge } from '../../components/common/ClockBadge'
import { GlassPanel } from '../../components/common/GlassPanel'
import { MoodGlyph } from '../../components/common/MoodGlyph'
import { ModelProgress } from '../../components/ai/ModelProgress'
import { listJournalEntries } from '../../database/journalRepository'
import { useAIStore } from '../../store/aiStore'
import { useMoodStore } from '../../store/moodStore'
import { useSettingsStore } from '../../store/settingsStore'
import { useUiStore } from '../../store/uiStore'
import type { JournalEntry } from '../../types'
import { MOOD_COPY } from '../../utils/moodConfig'

export function InsightsPage() {
  const navigate = useNavigate()
  const moods = useMoodStore((state) => state.entries)
  const consent = useSettingsStore((state) => state.aiJournalConsent)
  const enabled = useSettingsStore((state) => state.aiEnabled)
  const ai = useAIStore()
  const showToast = useUiStore((state) => state.showToast)
  const [journals, setJournals] = useState<JournalEntry[]>([])
  const [suggestion, setSuggestion] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    void listJournalEntries().then(setJournals)
  }, [])

  const observed = useMemo(
    () => observeMoodInsights(moods, consent ? journals.filter((item) => !item.draft) : []),
    [consent, journals, moods],
  )

  const reflect = async () => {
    if (!enabled) {
      showToast('Turn local AI on first.')
      return
    }
    setBusy(true)
    try {
      const observedText = [
        observed.weekly,
        observed.monthly,
        `Frequent moods: ${observed.frequent.map((item) => `${item.mood} ${item.count}`).join(', ') || 'none'}`,
        `User-reported tags: ${observed.tags.map((item) => item.tag).join(', ') || 'none'}`,
        consent ? `Journal tags: ${observed.journalThemes.join(', ') || 'none'}` : 'Journal text was not used.',
      ].join('\n')
      const text = await generateLocal(insightPrompt(observedText), { maxTokens: 180, temperature: 0.5 })
      setSuggestion(text)
    } catch (reason) {
      showToast(reason instanceof Error ? reason.message : 'Could not write a reflection.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="app-scroll pointer-events-auto h-full px-4 pb-[calc(128px+var(--safe-bottom))] pt-[max(18px,var(--safe-top))] md:px-8 md:pt-28">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <button className="touch-target inline-flex items-center text-sm font-semibold text-[var(--ms-accent)]" onClick={() => navigate('/ai')}>
              Back
            </button>
            <h1 className="mt-2 text-[28px] font-bold leading-tight">Mood insights</h1>
          </div>
          <ClockBadge compact />
        </div>
        <GlassPanel className="p-5">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--ms-accent)]">Observed</p>
          <p className="mt-2 text-sm leading-6">{observed.weekly}</p>
          <p className="mt-2 text-sm leading-6">{observed.monthly}</p>
          <div className="mt-4 space-y-2">
            {observed.frequent.map((item) => (
              <div key={item.mood} className="flex items-center justify-between rounded-2xl bg-white/70 px-3 py-2">
                <span className="flex items-center gap-2 text-sm">
                  <span className="sticker h-10 w-10">
                    <MoodGlyph mood={item.mood} />
                  </span>
                  {MOOD_COPY[item.mood].label}
                </span>
                <span className="text-sm font-semibold">{item.count}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-[var(--ms-muted)]">
            Recurring tags you recorded: {observed.tags.map((item) => item.tag).join(', ') || 'none yet'}
          </p>
          {consent ? (
            <p className="mt-2 text-sm text-[var(--ms-muted)]">
              Journal tags used with your permission: {observed.journalThemes.join(', ') || 'none yet'}
            </p>
          ) : (
            <p className="mt-2 text-sm text-[var(--ms-muted)]">Journal pages were left out because access is not allowed.</p>
          )}
        </GlassPanel>
        <GlassPanel className="p-5">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--ms-accent)]">Suggestion</p>
          <p className="mt-2 text-sm leading-6 text-[var(--ms-muted)]">
            Anything below is a local model reflection, not a measured fact.
          </p>
          <Button className="mt-4" disabled={busy} onClick={() => void reflect()}>
            Write a reflection
          </Button>
          {ai.status === 'downloading' || ai.status === 'loading' ? (
            <div className="mt-4">
              <ModelProgress progress={ai.progress} />
            </div>
          ) : null}
          {suggestion ? <p className="mt-4 whitespace-pre-wrap text-sm leading-6">{suggestion}</p> : null}
        </GlassPanel>
      </div>
    </div>
  )
}
