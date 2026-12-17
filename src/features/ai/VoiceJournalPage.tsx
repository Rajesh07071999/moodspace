import { Mic } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { ClockBadge } from '../../components/common/ClockBadge'
import { GlassPanel } from '../../components/common/GlassPanel'
import { saveJournalEntry } from '../../database/journalRepository'
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition'
import { useMoodStore } from '../../store/moodStore'
import { useSettingsStore } from '../../store/settingsStore'
import { useUiStore } from '../../store/uiStore'
import { toDateKey } from '../../utils/dates'
import { createId } from '../../utils/ids'

export function VoiceJournalPage() {
  const navigate = useNavigate()
  const speech = useSpeechRecognition()
  const currentMood = useMoodStore((state) => state.current?.mood ?? null)
  const refreshProgress = useSettingsStore((state) => state.refreshProgress)
  const showToast = useUiStore((state) => state.showToast)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  const useTranscript = () => {
    setBody((current) => [current, speech.transcript].filter(Boolean).join(current ? '\n' : ''))
  }

  const save = async () => {
    if (!body.trim() && !title.trim()) {
      showToast('Review the transcript before saving.')
      return
    }
    const now = new Date().toISOString()
    const id = createId('journal')
    await saveJournalEntry({
      id,
      title: title.trim(),
      body: body.trim(),
      mood: currentMood,
      tags: [],
      createdAt: now,
      updatedAt: now,
      dateKey: toDateKey(),
      draft: false,
    })
    await refreshProgress()
    showToast('Voice journal saved on this device.')
    navigate(`/journal/${id}`)
  }

  return (
    <div className="app-scroll pointer-events-auto h-full px-4 pb-[calc(128px+var(--safe-bottom))] pt-[max(18px,var(--safe-top))] md:px-8 md:pt-28">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <button className="touch-target inline-flex items-center text-sm font-semibold text-[var(--ms-accent)]" onClick={() => navigate('/ai')}>
              Back
            </button>
            <h1 className="mt-2 text-[28px] font-bold leading-tight">Voice journal</h1>
          </div>
          <ClockBadge compact />
        </div>
        <GlassPanel className="p-5">
          <div className="companion-sticker mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-white text-4xl shadow-[0_12px_24px_rgba(255,79,154,0.2)]">
            {speech.listening ? '🎙️' : '💬'}
          </div>
          <p className="text-sm leading-6 text-[var(--ms-muted)]">
            Speech stays in the browser when recognition is available. You can always type, then edit the transcript before saving.
          </p>
          <div className="mt-4 flex gap-2">
            <Button onClick={() => (speech.listening ? speech.stop() : speech.start())}>
              <Mic size={16} />
              {speech.listening ? 'Stop listening' : speech.supported ? 'Start listening' : 'Speech unavailable'}
            </Button>
            <Button tone="soft" onClick={useTranscript}>
              Use transcript
            </Button>
          </div>
          {speech.error ? <p className="mt-3 text-sm text-[#c45b86]">{speech.error}</p> : null}
          <p className="mt-4 text-xs text-[var(--ms-muted)]">Live transcript</p>
          <textarea
            value={speech.transcript}
            onChange={(event) => speech.setTranscript(event.target.value)}
            className="mt-1 min-h-24 w-full rounded-2xl bg-white/80 p-3 text-sm outline-none"
          />
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Title this moment"
            className="mt-4 h-12 w-full rounded-2xl bg-white/80 px-3 text-sm outline-none"
          />
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Review and edit before saving"
            className="mt-3 min-h-40 w-full rounded-2xl bg-white/80 p-3 text-sm outline-none"
          />
          <Button className="mt-4 w-full" onClick={() => void save()}>
            Save reviewed page
          </Button>
        </GlassPanel>
      </div>
    </div>
  )
}
