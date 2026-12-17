import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LLM_MODELS, NLP_MODELS } from '../../ai/catalog'
import { clearModelCaches, ensureLLM, ensureNLP, isSelectedModelCached, unloadAI } from '../../ai/runtime'
import { Button } from '../../components/common/Button'
import { ClockBadge } from '../../components/common/ClockBadge'
import { GlassPanel } from '../../components/common/GlassPanel'
import { ModelProgress } from '../../components/ai/ModelProgress'
import { useAIStore } from '../../store/aiStore'
import { useSettingsStore } from '../../store/settingsStore'
import { useUiStore } from '../../store/uiStore'
import type { AIProviderPref } from '../../types'

const PREFS: Array<{ id: AIProviderPref; label: string }> = [
  { id: 'auto', label: 'Auto' },
  { id: 'webllm', label: 'WebLLM' },
  { id: 'transformers', label: 'Transformers.js' },
]

export function ModelManagerPage() {
  const navigate = useNavigate()
  const settings = useSettingsStore()
  const ai = useAIStore()
  const showToast = useUiStore((state) => state.showToast)
  const [cached, setCached] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    void ai.refresh()
    void isSelectedModelCached().then(setCached)
  }, [ai, settings.aiModelId])

  const load = async () => {
    setBusy(true)
    try {
      await ensureLLM()
      await ensureNLP()
      setCached(await isSelectedModelCached())
      showToast('Local models are ready.')
    } catch (reason) {
      showToast(reason instanceof Error ? reason.message : 'Could not load models.')
    } finally {
      setBusy(false)
    }
  }

  const clearCache = async () => {
    setBusy(true)
    try {
      await clearModelCaches()
      setCached(false)
      showToast('Downloaded model cache cleared.')
    } catch {
      showToast('Could not clear every cache entry.')
    } finally {
      setBusy(false)
    }
  }

  const caps = ai.capabilities

  return (
    <div className="app-scroll pointer-events-auto h-full px-4 pb-[calc(128px+var(--safe-bottom))] pt-[max(18px,var(--safe-top))] md:px-8 md:pt-28">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <button className="touch-target inline-flex items-center text-sm font-semibold text-[var(--ms-accent)]" onClick={() => navigate('/ai')}>
              Back
            </button>
            <h1 className="mt-2 text-[28px] font-bold leading-tight">Local model manager</h1>
          </div>
          <ClockBadge compact />
        </div>

        <GlassPanel className="p-5">
          <h2 className="font-semibold">Device check</h2>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <p>WebGPU: {caps ? (caps.webgpu ? 'Available' : 'Unavailable') : 'Checking…'}</p>
            <p>WASM: {caps ? (caps.wasm ? 'Available' : 'Unavailable') : 'Checking…'}</p>
            <p>Workers: {caps ? (caps.workers ? 'Available' : 'Unavailable') : 'Checking…'}</p>
            <p>Speech: {caps ? (caps.webSpeech ? 'Available' : 'Type fallback') : 'Checking…'}</p>
            <p>Memory: {caps?.deviceMemoryGb ? `${caps.deviceMemoryGb} GB` : 'Unknown'}</p>
            <p>Cores: {caps?.hardwareConcurrency ?? '—'}</p>
          </div>
          {caps?.lowMemory ? (
            <p className="mt-3 text-sm text-[#c45b86]">This device looks low on memory. Keep the guard on unless you want to try anyway.</p>
          ) : null}
        </GlassPanel>

        <GlassPanel className="p-5">
          <h2 className="font-semibold">AI controls</h2>
          <Toggle label="Enable local AI" checked={settings.aiEnabled} onChange={(value) => void settings.update({ aiEnabled: value })} />
          <Toggle
            label="Low-memory guard"
            checked={settings.aiLowMemoryGuard}
            onChange={(value) => void settings.update({ aiLowMemoryGuard: value })}
          />
          <Toggle
            label="Allow journal text for AI"
            checked={settings.aiJournalConsent}
            onChange={(value) => void settings.update({ aiJournalConsent: value })}
          />
          <Toggle
            label="Keep companion memory notes"
            checked={settings.aiMemoryEnabled}
            onChange={(value) => void settings.update({ aiMemoryEnabled: value })}
          />
          <label className="mt-3 block text-xs text-[var(--ms-muted)]">Memory notes</label>
          <textarea
            value={settings.aiMemoryNotes}
            onChange={(event) => void settings.update({ aiMemoryNotes: event.target.value })}
            className="mt-1 min-h-20 w-full rounded-2xl bg-white/70 p-3 text-sm outline-none"
            placeholder="Optional notes the companion may remember. Stored only on this device."
          />
        </GlassPanel>

        <GlassPanel className="p-5">
          <h2 className="font-semibold">Provider</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {PREFS.map((item) => (
              <button
                key={item.id}
                onClick={() => void settings.update({ aiProviderPref: item.id })}
                className={`touch-target rounded-full px-4 text-sm ${
                  settings.aiProviderPref === item.id ? 'bg-[linear-gradient(90deg,#ff7eb3,#ff4f9a)] text-white' : 'bg-white/80'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-[var(--ms-muted)]">
            Auto uses WebLLM when WebGPU is available, then Transformers.js WASM. MoodSpace never falls back to a paid cloud API.
          </p>
        </GlassPanel>

        <GlassPanel className="p-5">
          <h2 className="font-semibold">Language models</h2>
          <div className="mt-3 space-y-2">
            {LLM_MODELS.map((model) => (
              <button
                key={model.id}
                onClick={() => void settings.update({ aiModelId: model.id, aiProviderPref: model.provider })}
                className={`w-full rounded-2xl px-3 py-3 text-left ${settings.aiModelId === model.id ? 'bg-[#ffe0ee]' : 'bg-white/70'}`}
              >
                <p className="text-sm font-semibold">{model.label}</p>
                <p className="text-xs text-[var(--ms-muted)]">
                  {model.provider} · {model.sizeLabel} · {model.notes}
                </p>
              </button>
            ))}
          </div>
        </GlassPanel>

        <GlassPanel className="p-5">
          <h2 className="font-semibold">NLP models</h2>
          {NLP_MODELS.filter((item) => item.task === 'sentiment').map((model) => (
            <button
              key={model.id}
              onClick={() => void settings.update({ nlpModelId: model.id })}
              className={`mt-3 w-full rounded-2xl px-3 py-3 text-left ${settings.nlpModelId === model.id ? 'bg-[#ffe0ee]' : 'bg-white/70'}`}
            >
              <p className="text-sm font-semibold">{model.label}</p>
              <p className="text-xs text-[var(--ms-muted)]">{model.sizeLabel} · sentiment on this device</p>
            </button>
          ))}
        </GlassPanel>

        <GlassPanel className="p-5">
          <h2 className="font-semibold">Status</h2>
          <p className="mt-2 text-sm">State: {ai.status}</p>
          <p className="text-sm">Provider: {ai.providerLabel ?? 'Not loaded'}</p>
          <p className="text-sm">Cached WebLLM files: {cached ? 'Yes' : 'Not yet'}</p>
          {ai.status === 'downloading' || ai.status === 'loading' ? <div className="mt-3"><ModelProgress progress={ai.progress} /></div> : null}
          {ai.error ? <p className="mt-2 text-sm text-[#c45b86]">{ai.error}</p> : null}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Button className="flex-1" disabled={busy || !settings.aiEnabled} onClick={() => void load()}>
              Load models now
            </Button>
            <Button tone="soft" className="flex-1" disabled={busy} onClick={() => void unloadAI()}>
              Unload
            </Button>
          </div>
          <Button tone="soft" className="mt-2 w-full" disabled={busy} onClick={() => void clearCache()}>
            Clear downloaded model cache
          </Button>
        </GlassPanel>
      </div>
    </div>
  )
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className="mt-3 flex w-full items-center justify-between rounded-2xl bg-white/70 px-3 py-3 text-left"
    >
      <span className="text-sm">{label}</span>
      <span className={`h-7 w-12 rounded-full p-1 ${checked ? 'bg-[#ff4f9a]' : 'bg-[#ffd0e4]'}`}>
        <span className={`block h-5 w-5 rounded-full bg-white transition ${checked ? 'translate-x-5' : ''}`} />
      </span>
    </button>
  )
}
