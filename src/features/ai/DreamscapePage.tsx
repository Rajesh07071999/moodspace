import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { extractJsonObject, mapPromptToDreamscape, validateDreamscape } from '../../ai/dreamscape'
import { dreamscapePrompt } from '../../ai/prompts'
import { generateLocal } from '../../ai/runtime'
import { Button } from '../../components/common/Button'
import { ClockBadge } from '../../components/common/ClockBadge'
import { GlassPanel } from '../../components/common/GlassPanel'
import { ModelProgress } from '../../components/ai/ModelProgress'
import { markDreamscapeApplied, saveDreamscape } from '../../database/aiRepository'
import { useAIStore } from '../../store/aiStore'
import { useSettingsStore } from '../../store/settingsStore'
import { useUiStore } from '../../store/uiStore'
import { useWorldStore } from '../../store/worldStore'
import type { DreamscapeConfig } from '../../types'
import { createId } from '../../utils/ids'

const EXAMPLE = 'Create a peaceful island with a waterfall, pink flowers, a sunset and glowing butterflies.'

export function DreamscapePage() {
  const navigate = useNavigate()
  const enabled = useSettingsStore((state) => state.aiEnabled)
  const ai = useAIStore()
  const showToast = useUiStore((state) => state.showToast)
  const applyDreamscape = useWorldStore((state) => state.applyDreamscape)
  const [prompt, setPrompt] = useState(EXAMPLE)
  const [config, setConfig] = useState<DreamscapeConfig | null>(null)
  const [source, setSource] = useState<'model' | 'mapped'>('mapped')
  const [busy, setBusy] = useState(false)

  const create = async () => {
    if (!prompt.trim()) return
    setBusy(true)
    try {
      if (enabled) {
        try {
          const raw = await generateLocal(dreamscapePrompt(prompt), { maxTokens: 180, temperature: 0.2 })
          const parsed = validateDreamscape(extractJsonObject(raw))
          setConfig(parsed)
          setSource('model')
          return
        } catch {
          // Keep going with a validated mapping of the user's own words.
        }
      }
      setConfig(mapPromptToDreamscape(prompt))
      setSource('mapped')
      showToast(enabled ? 'The model output was not valid JSON, so your words were mapped onto the island settings.' : 'AI is off, so your words were mapped onto existing island settings.')
    } finally {
      setBusy(false)
    }
  }

  const apply = async () => {
    if (!config) return
    const record = {
      id: createId('dream'),
      prompt,
      config,
      source,
      createdAt: new Date().toISOString(),
      applied: true,
    }
    await saveDreamscape(record)
    await markDreamscapeApplied(record.id)
    applyDreamscape(config)
    showToast('Island settings updated from your Dreamscape.')
    navigate('/')
  }

  return (
    <div className="app-scroll pointer-events-auto h-full px-4 pb-[calc(128px+var(--safe-bottom))] pt-[max(18px,var(--safe-top))] md:px-8 md:pt-28">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <button className="touch-target inline-flex items-center text-sm font-semibold text-[var(--ms-accent)]" onClick={() => navigate('/ai')}>
              Back
            </button>
            <h1 className="mt-2 text-[28px] font-bold leading-tight">Dreamscape</h1>
          </div>
          <ClockBadge compact />
        </div>
        <GlassPanel className="p-5">
          <p className="text-sm leading-6 text-[var(--ms-muted)]">
            This configures existing island pieces: waterfall, flowers, weather, butterflies, crystals, and trees. It does not generate new realistic 3D models.
          </p>
          <textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            className="mt-4 min-h-28 w-full rounded-2xl bg-white/80 p-3 text-sm outline-none"
          />
          <Button className="mt-4 w-full" disabled={busy} onClick={() => void create()}>
            Shape this world
          </Button>
          {ai.status === 'downloading' || ai.status === 'loading' ? (
            <div className="mt-4">
              <ModelProgress progress={ai.progress} />
            </div>
          ) : null}
        </GlassPanel>
        {config ? (
          <GlassPanel className="p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--ms-accent)]">
              {source === 'model' ? 'Validated model configuration' : 'Validated mapping of your words'}
            </p>
            <pre className="mt-3 overflow-x-auto rounded-2xl bg-white/70 p-3 text-xs leading-6">{JSON.stringify(config, null, 2)}</pre>
            <Button className="mt-4 w-full" onClick={() => void apply()}>
              Apply to the island
            </Button>
          </GlassPanel>
        ) : null}
      </div>
    </div>
  )
}
