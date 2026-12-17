import { ImagePlus, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BottomSheet } from '../../components/common/BottomSheet'
import { Button } from '../../components/common/Button'
import { ClockBadge } from '../../components/common/ClockBadge'
import { GlassPanel } from '../../components/common/GlassPanel'
import { MoodGlyph } from '../../components/common/MoodGlyph'
import {
  deleteJournalEntry,
  getJournalEntry,
  saveJournalEntry,
} from '../../database/journalRepository'
import { useVisualViewport } from '../../hooks/useVisualViewport'
import { useMoodStore } from '../../store/moodStore'
import { useSettingsStore } from '../../store/settingsStore'
import { useUiStore } from '../../store/uiStore'
import type { JournalEntry, MoodId } from '../../types'
import { toDateKey } from '../../utils/dates'
import { createId } from '../../utils/ids'
import { ALL_MOODS, MOOD_COPY } from '../../utils/moodConfig'

const PROMPTS = [
  'What made you smile today?',
  'What has been on your mind?',
  'What would you like to let go of?',
]

export function JournalEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const keyboard = useVisualViewport()
  const currentMood = useMoodStore((state) => state.current?.mood ?? null)
  const refreshProgress = useSettingsStore((state) => state.refreshProgress)
  const showToast = useUiStore((state) => state.showToast)
  const prompt = useMemo(() => PROMPTS[new Date().getDate() % PROMPTS.length], [])

  const [entry, setEntry] = useState<JournalEntry | null>(null)
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('Ready')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const isNew = !id || id === 'new'

  useEffect(() => {
    let cancelled = false
    const boot = async () => {
      if (!isNew && id) {
        const existing = await getJournalEntry(id)
        if (!cancelled) {
          setEntry(existing ?? null)
          setLoading(false)
        }
        return
      }
      const draft: JournalEntry = {
        id: createId('journal'),
        title: '',
        body: '',
        mood: currentMood,
        tags: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        dateKey: toDateKey(),
        draft: true,
      }
      if (!cancelled) {
        setEntry(draft)
        setLoading(false)
      }
    }
    void boot()
    return () => {
      cancelled = true
    }
  }, [currentMood, id, isNew])

  useEffect(() => {
    if (!entry) return
    setStatus('Saving…')
    const timer = window.setTimeout(() => {
      const next = {
        ...entry,
        updatedAt: new Date().toISOString(),
        draft: !(entry.title.trim() || entry.body.trim()),
      }
      void saveJournalEntry(next)
        .then(() => {
          setStatus('Saved on this device')
          if (isNew) navigate(`/journal/${entry.id}`, { replace: true })
        })
        .catch(() => setStatus('Could not save'))
    }, 650)
    return () => window.clearTimeout(timer)
  }, [entry, isNew, navigate])

  const update = (patch: Partial<JournalEntry>) => {
    setEntry((current) => (current ? { ...current, ...patch } : current))
  }

  const onImage = (file: File | undefined) => {
    if (!file) return
    if (file.size > 1_500_000) {
      showToast('Please choose an image under 1.5 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => update({ imageDataUrl: String(reader.result) })
    reader.readAsDataURL(file)
  }

  const finish = async () => {
    if (!entry) return
    await saveJournalEntry({ ...entry, draft: false, updatedAt: new Date().toISOString() })
    await refreshProgress()
    showToast('Page saved.')
    navigate('/journal')
  }

  const remove = async () => {
    if (!entry) return
    await deleteJournalEntry(entry.id)
    showToast('Page removed.')
    navigate('/journal')
  }

  if (loading) {
    return (
      <div className="pointer-events-auto flex h-full items-center justify-center text-sm text-[var(--ms-muted)]">
        Opening the page…
      </div>
    )
  }

  if (!entry) {
    return (
      <div className="pointer-events-auto px-4 pt-24">
        <GlassPanel className="mx-auto max-w-lg p-6">
          <h1 className="text-xl font-semibold">This page is gone</h1>
          <Button className="mt-4" onClick={() => navigate('/journal')}>
            Back to journal
          </Button>
        </GlassPanel>
      </div>
    )
  }

  return (
    <div
      className="app-scroll pointer-events-auto h-full px-4 pt-[max(18px,var(--safe-top))] md:px-8 md:pt-28"
      style={{ paddingBottom: `calc(140px + var(--safe-bottom) + ${keyboard}px)` }}
    >
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between gap-3">
          <button className="touch-target text-sm font-bold text-[var(--ms-accent)]" onClick={() => navigate('/journal')}>
            Back
          </button>
          <ClockBadge compact />
          <button className="touch-target text-[#c45b86]" onClick={() => setConfirmDelete(true)} aria-label="Delete page">
            <Trash2 size={18} />
          </button>
        </div>

        <GlassPanel className="mt-4 p-5">
          <p className="text-[15px] font-semibold italic text-[var(--ms-accent)]">{prompt}</p>
          <p className="mt-1 text-xs text-[var(--ms-muted)]">{status}</p>
          <input
            value={entry.title}
            onChange={(event) => update({ title: event.target.value })}
            placeholder="Title this moment"
            className="mt-4 w-full bg-transparent text-2xl font-bold outline-none placeholder:text-[#c489a4]"
          />
          <textarea
            value={entry.body}
            onChange={(event) => update({ body: event.target.value })}
            placeholder="Write as slowly as you like."
            className="mt-4 min-h-[240px] w-full resize-none bg-transparent text-[16px] leading-7 outline-none placeholder:text-[#c489a4]"
          />

          <p className="mt-2 text-sm text-[var(--ms-muted)]">Feeling with this page</p>
          <div className="mt-3 grid grid-cols-5 gap-1">
            {ALL_MOODS.map((mood) => (
              <button
                key={mood.id}
                onClick={() => update({ mood: mood.id as MoodId })}
                className={`touch-target flex flex-col items-center rounded-2xl px-1 py-2 ${
                  entry.mood === mood.id ? 'bg-[#ffe0ee]' : 'bg-white/80'
                }`}
              >
                <span className={`sticker ${entry.mood === mood.id ? 'sticker-bounce h-14 w-14' : 'h-11 w-11'}`}>
                  <MoodGlyph mood={mood.id} />
                </span>
                <span className="mt-1 text-[11px] font-bold">{mood.label}</span>
              </button>
            ))}
          </div>

          <p className="mt-4 text-sm text-[var(--ms-muted)]">Tags</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(entry.mood ? MOOD_COPY[entry.mood].tags : ['quiet', 'hope', 'release']).map((tag) => {
              const active = entry.tags.includes(tag)
              return (
                <button
                  key={tag}
                  onClick={() =>
                    update({
                      tags: active ? entry.tags.filter((item) => item !== tag) : [...entry.tags, tag],
                    })
                  }
                  className={`touch-target rounded-full px-4 text-sm ${
                    active ? 'bg-[#ffb3d4] text-[var(--ms-ink)]' : 'bg-white/80'
                  }`}
                >
                  {tag}
                </button>
              )
            })}
          </div>

          <label className="mt-5 flex items-center gap-2 text-sm font-semibold text-[var(--ms-accent)]">
            <ImagePlus size={16} />
            Attach an image
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => onImage(event.target.files?.[0])}
            />
          </label>
          {entry.imageDataUrl ? (
            <img src={entry.imageDataUrl} alt="Journal attachment" className="mt-3 max-h-48 rounded-2xl object-cover" />
          ) : null}

          <Button className="mt-6 w-full" onClick={() => void finish()}>
            Keep this page
          </Button>
        </GlassPanel>
      </div>

      <BottomSheet open={confirmDelete} title="Remove this page?" onClose={() => setConfirmDelete(false)}>
        <p className="text-sm leading-6 text-[var(--ms-muted)]">The page will leave this device. Your other writing stays.</p>
        <div className="mt-5 flex gap-2">
          <Button tone="soft" className="flex-1" onClick={() => setConfirmDelete(false)}>
            Keep it
          </Button>
          <Button className="flex-1" onClick={() => void remove()}>
            Remove
          </Button>
        </div>
      </BottomSheet>
    </div>
  )
}
