import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { journalQuestionsPrompt, journalSummaryPrompt, journalThemesPrompt, journalTitlePrompt } from '../../ai/prompts'
import { analyzeSentiment, ensureNLP, generateLocal } from '../../ai/runtime'
import { Button } from '../../components/common/Button'
import { ClockBadge } from '../../components/common/ClockBadge'
import { GlassPanel } from '../../components/common/GlassPanel'
import { ModelProgress } from '../../components/ai/ModelProgress'
import { listJournalEntries, saveJournalEntry } from '../../database/journalRepository'
import { useAIStore } from '../../store/aiStore'
import { useSettingsStore } from '../../store/settingsStore'
import { useUiStore } from '../../store/uiStore'
import type { JournalEntry } from '../../types'

export function JournalAssistantPage() {
  const navigate = useNavigate()
  const consent = useSettingsStore((state) => state.aiJournalConsent)
  const update = useSettingsStore((state) => state.update)
  const enabled = useSettingsStore((state) => state.aiEnabled)
  const ai = useAIStore()
  const showToast = useUiStore((state) => state.showToast)
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [selected, setSelected] = useState<string>('')
  const [result, setResult] = useState('')
  const [suggestedTitle, setSuggestedTitle] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    void listJournalEntries().then((rows) => {
      const usable = rows.filter((row) => row.body.trim() || row.title.trim())
      setEntries(usable)
      setSelected(usable[0]?.id ?? '')
    })
  }, [])

  const entry = entries.find((item) => item.id === selected)

  const run = async (kind: 'title' | 'summary' | 'themes' | 'questions' | 'sentiment') => {
    if (!enabled) {
      showToast('Turn local AI on first.')
      return
    }
    if (!consent) {
      showToast('Allow journal text for AI before analyzing a page.')
      return
    }
    if (!entry?.body.trim()) {
      showToast('Choose a page with writing.')
      return
    }
    setBusy(true)
    setResult('')
    try {
      if (kind === 'sentiment') {
        await ensureNLP()
        const sentiment = await analyzeSentiment(entry.body)
        setResult(`Observed model label: ${sentiment.label} (${Math.round(sentiment.score * 100)}%). This is a local classifier result, not a diagnosis.`)
        return
      }
      const prompt =
        kind === 'title'
          ? journalTitlePrompt(entry.body)
          : kind === 'summary'
            ? journalSummaryPrompt(entry.body)
            : kind === 'themes'
              ? journalThemesPrompt(entry.body)
              : journalQuestionsPrompt(entry.body)
      const text = await generateLocal(prompt, { maxTokens: kind === 'title' ? 24 : 180, temperature: 0.5 })
      setResult(text)
      if (kind === 'title') setSuggestedTitle(text.replace(/["']/g, '').trim())
    } catch (reason) {
      showToast(reason instanceof Error ? reason.message : 'The assistant could not finish.')
    } finally {
      setBusy(false)
    }
  }

  const applyTitle = async () => {
    if (!entry || !suggestedTitle) return
    await saveJournalEntry({ ...entry, title: suggestedTitle, updatedAt: new Date().toISOString() })
    showToast('Title applied. The original writing was left as you wrote it.')
    setEntries((rows) => rows.map((item) => (item.id === entry.id ? { ...item, title: suggestedTitle } : item)))
  }

  return (
    <div className="app-scroll pointer-events-auto h-full px-4 pb-[calc(128px+var(--safe-bottom))] pt-[max(18px,var(--safe-top))] md:px-8 md:pt-28">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <button className="touch-target inline-flex items-center text-sm font-semibold text-[var(--ms-accent)]" onClick={() => navigate('/ai')}>
              Back
            </button>
            <h1 className="mt-2 text-[28px] font-bold leading-tight">Journal assistant</h1>
          </div>
          <ClockBadge compact />
        </div>
        <GlassPanel className="p-5">
          <p className="text-sm leading-6 text-[var(--ms-muted)]">
            Journal pages stay on this device. The assistant will not read them until you allow it, and it will not rewrite a page unless you approve.
          </p>
          <Button className="mt-4" tone={consent ? 'soft' : 'primary'} onClick={() => void update({ aiJournalConsent: !consent })}>
            {consent ? 'Journal access allowed' : 'Allow journal access'}
          </Button>
        </GlassPanel>
        <GlassPanel className="p-5">
          <label className="text-xs text-[var(--ms-muted)]">Page</label>
          <select
            value={selected}
            onChange={(event) => setSelected(event.target.value)}
            className="mt-2 h-12 w-full rounded-2xl bg-white/80 px-3 text-sm outline-none"
          >
            {entries.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title || 'Untitled reflection'}
              </option>
            ))}
          </select>
          <p className="mt-3 line-clamp-4 text-sm leading-6 text-[var(--ms-muted)]">{entry?.body || 'No journal pages yet.'}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button disabled={busy} onClick={() => void run('title')}>
              Suggest title
            </Button>
            <Button tone="soft" disabled={busy} onClick={() => void run('summary')}>
              Summarize
            </Button>
            <Button tone="soft" disabled={busy} onClick={() => void run('themes')}>
              Themes
            </Button>
            <Button tone="soft" disabled={busy} onClick={() => void run('questions')}>
              Questions
            </Button>
            <Button tone="soft" className="col-span-2" disabled={busy} onClick={() => void run('sentiment')}>
              Local sentiment
            </Button>
          </div>
          {ai.status === 'downloading' || ai.status === 'loading' ? (
            <div className="mt-4">
              <ModelProgress progress={ai.progress} />
            </div>
          ) : null}
          {result ? <p className="mt-4 whitespace-pre-wrap text-sm leading-6">{result}</p> : null}
          {suggestedTitle ? (
            <Button className="mt-4 w-full" onClick={() => void applyTitle()}>
              Apply suggested title
            </Button>
          ) : null}
        </GlassPanel>
      </div>
    </div>
  )
}
