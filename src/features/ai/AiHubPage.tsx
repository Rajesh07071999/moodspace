import { BookOpen, Compass, MessageCircle, Mic, Settings2, Sparkles, Sun } from 'lucide-react'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClockBadge } from '../../components/common/ClockBadge'
import { GlassPanel } from '../../components/common/GlassPanel'
import { useAIStore } from '../../store/aiStore'
import { useSettingsStore } from '../../store/settingsStore'

const CARDS = [
  { to: '/ai/companion', title: 'Companion', copy: 'Talk with Lumen, a local companion on this device.', icon: MessageCircle },
  { to: '/ai/journal', title: 'Journal assistant', copy: 'Titles, summaries, and reflection questions.', icon: BookOpen },
  { to: '/ai/insights', title: 'Mood insights', copy: 'Observed patterns, then gentle suggestions.', icon: Sparkles },
  { to: '/ai/story', title: 'Daily story', copy: 'A short island tale from approved mood notes.', icon: Sun },
  { to: '/ai/dreamscape', title: 'Dreamscape', copy: 'Describe a world and configure the island.', icon: Compass },
  { to: '/ai/voice', title: 'Voice journal', copy: 'Speak, review the transcript, then save.', icon: Mic },
  { to: '/ai/models', title: 'Model manager', copy: 'Downloads, device checks, and AI controls.', icon: Settings2 },
]

export function AiHubPage() {
  const navigate = useNavigate()
  const enabled = useSettingsStore((state) => state.aiEnabled)
  const refresh = useAIStore((state) => state.refresh)
  const status = useAIStore((state) => state.status)
  const capabilities = useAIStore((state) => state.capabilities)

  useEffect(() => {
    void refresh()
  }, [refresh])

  return (
    <div className="app-scroll pointer-events-auto h-full px-4 pb-[calc(128px+var(--safe-bottom))] pt-[max(18px,var(--safe-top))] md:px-8 md:pt-28">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[var(--ms-accent)]">On this device</p>
            <h1 className="mt-2 text-[28px] font-bold leading-tight">Lumen, your local companion</h1>
          </div>
          <ClockBadge compact />
        </div>
        <GlassPanel className="mt-5 p-4">
          <p className="text-sm leading-6 text-[var(--ms-muted)]">
            AI stays in this browser. Models download only when you first use a feature. MoodSpace never sends journal pages to a paid API.
          </p>
          <p className="mt-2 text-xs text-[var(--ms-muted)]">
            Status: {enabled ? status : 'AI turned off'} · WebGPU {capabilities?.webgpu ? 'ready' : 'not available'}
          </p>
        </GlassPanel>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {CARDS.map((card) => {
            const Icon = card.icon
            return (
              <button key={card.to} onClick={() => navigate(card.to)} className="glass rounded-[24px] p-4 text-left">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#ffe0ee] text-[var(--ms-accent)]">
                  <Icon size={18} />
                </span>
                <p className="mt-3 font-semibold">{card.title}</p>
                <p className="mt-1 text-sm leading-6 text-[var(--ms-muted)]">{card.copy}</p>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
