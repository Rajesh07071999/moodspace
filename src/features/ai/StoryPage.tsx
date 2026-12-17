import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { storyPrompt } from '../../ai/prompts'
import { generateLocal } from '../../ai/runtime'
import { Button } from '../../components/common/Button'
import { ClockBadge } from '../../components/common/ClockBadge'
import { GlassPanel } from '../../components/common/GlassPanel'
import { ModelProgress } from '../../components/ai/ModelProgress'
import { useAIStore } from '../../store/aiStore'
import { useMoodStore } from '../../store/moodStore'
import { useSettingsStore } from '../../store/settingsStore'
import { useUiStore } from '../../store/uiStore'
import { MOOD_COPY } from '../../utils/moodConfig'

export function StoryPage() {
  const navigate = useNavigate()
  const settings = useSettingsStore()
  const current = useMoodStore((state) => state.current)
  const ai = useAIStore()
  const showToast = useUiStore((state) => state.showToast)
  const [allowed, setAllowed] = useState(false)
  const [story, setStory] = useState('')
  const [busy, setBusy] = useState(false)

  const generate = async () => {
    if (!settings.aiEnabled) {
      showToast('Turn local AI on first.')
      return
    }
    if (!allowed) {
      showToast('Approve using your mood note for this story.')
      return
    }
    setBusy(true)
    try {
      const mood = current ? `${MOOD_COPY[current.mood].label}, intensity ${current.intensity}` : 'unrecorded'
      const notes = [current?.tags.join(', '), current?.note].filter(Boolean).join('. ')
      const text = await generateLocal(storyPrompt({ name: settings.displayName, mood, notes }), {
        maxTokens: 280,
        temperature: 0.8,
      })
      setStory(text)
    } catch (reason) {
      showToast(reason instanceof Error ? reason.message : 'The story could not be written.')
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
            <h1 className="mt-2 text-[28px] font-bold leading-tight">Daily story</h1>
          </div>
          <ClockBadge compact />
        </div>
        <GlassPanel className="p-5">
          <p className="text-sm leading-6 text-[var(--ms-muted)]">
            The story uses only mood details you approve for this request. It rearranges the existing island world; it does not invent new 3D models.
          </p>
          <label className="mt-4 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={allowed} onChange={(event) => setAllowed(event.target.checked)} />
            Use my latest mood for this story
          </label>
          <Button className="mt-4 w-full" disabled={busy} onClick={() => void generate()}>
            Tell today’s island story
          </Button>
          {ai.status === 'downloading' || ai.status === 'loading' ? (
            <div className="mt-4">
              <ModelProgress progress={ai.progress} />
            </div>
          ) : null}
          {story ? <p className="mt-4 whitespace-pre-wrap text-sm leading-7">{story}</p> : null}
        </GlassPanel>
      </div>
    </div>
  )
}
