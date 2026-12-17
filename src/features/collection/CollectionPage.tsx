import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BottomSheet } from '../../components/common/BottomSheet'
import { Button } from '../../components/common/Button'
import { ClockBadge } from '../../components/common/ClockBadge'
import { GlassPanel } from '../../components/common/GlassPanel'
import { InstallPanel } from '../../components/pwa/InstallPanel'
import { deleteAllPersonalData, exportAllData } from '../../database/settingsRepository'
import { useMoodStore } from '../../store/moodStore'
import { useSettingsStore } from '../../store/settingsStore'
import { useUiStore } from '../../store/uiStore'
import { useWorldStore } from '../../store/worldStore'
import type { ThemeId } from '../../types'
import { ACHIEVEMENTS, DECOR_ITEMS } from '../../utils/catalog'

const THEMES: Array<{ id: ThemeId; label: string }> = [
  { id: 'dusk', label: 'Dusk' },
  { id: 'dawn', label: 'Dawn' },
  { id: 'grove', label: 'Grove' },
]

export function CollectionPage() {
  const navigate = useNavigate()
  const settings = useSettingsStore()
  const loadMoods = useMoodStore((state) => state.load)
  const hydrateMood = useWorldStore((state) => state.hydrateMood)
  const showToast = useUiStore((state) => state.showToast)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [name, setName] = useState(settings.displayName)

  const unlockedDecor = useMemo(
    () => DECOR_ITEMS.filter((item) => settings.unlocked.includes(item.id)),
    [settings.unlocked],
  )

  const toggleDecor = async (id: string) => {
    const equipped = settings.equippedDecor.includes(id)
      ? settings.equippedDecor.filter((item) => item !== id)
      : [...settings.equippedDecor, id]
    await settings.update({ equippedDecor: equipped })
    showToast(equipped.includes(id) ? 'Placed in your world.' : 'Returned to the shelf.')
  }

  const download = async () => {
    const json = await exportAllData()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'moodspace-export.json'
    link.click()
    URL.revokeObjectURL(url)
    showToast('Export downloaded.')
  }

  const wipe = async () => {
    await deleteAllPersonalData()
    await settings.load()
    await loadMoods()
    hydrateMood('calm')
    setConfirmDelete(false)
    showToast('This device is clear again.')
  }

  return (
    <div className="app-scroll pointer-events-auto h-full px-4 pb-[calc(128px+var(--safe-bottom))] pt-[max(18px,var(--safe-top))] md:px-8 md:pt-28">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[var(--ms-accent)]">You</p>
            <h1 className="mt-2 text-[28px] font-bold leading-tight">Your island, your pace</h1>
          </div>
          <ClockBadge compact />
        </div>

        <GlassPanel className="p-5">
          <div className="flex items-center gap-4">
            <div
              className="h-16 w-16 rounded-full"
              style={{
                background: `radial-gradient(circle at 35% 30%, #fff7ea, hsl(${settings.avatarHue} 70% 78%))`,
              }}
            />
            <div className="flex-1">
              <label className="text-xs text-[var(--ms-muted)]">Name</label>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                onBlur={() => void settings.update({ displayName: name.trim() || 'Traveler' })}
                className="mt-1 w-full bg-transparent text-lg font-semibold outline-none"
              />
            </div>
          </div>
          <label className="mt-4 block text-xs text-[var(--ms-muted)]">Avatar light</label>
          <input
            type="range"
            min={200}
            max={320}
            value={settings.avatarHue}
            onChange={(event) => void settings.update({ avatarHue: Number(event.target.value) })}
            className="mt-2 w-full"
          />
        </GlassPanel>

        <GlassPanel className="p-5">
          <InstallPanel />
        </GlassPanel>

        <GlassPanel className="p-5">
          <h2 className="font-semibold">Decorations</h2>
          <p className="mt-1 text-sm text-[var(--ms-muted)]">Unlocks arrive gently, without streaks or pressure.</p>
          <div className="mt-4 space-y-3">
            {DECOR_ITEMS.map((item) => {
              const unlocked = settings.unlocked.includes(item.id)
              const equipped = settings.equippedDecor.includes(item.id)
              return (
                <div key={item.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white/70 px-3 py-3">
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="text-xs text-[var(--ms-muted)]">{unlocked ? item.description : 'Still waiting in the mist.'}</p>
                  </div>
                  <Button
                    tone={equipped ? 'primary' : 'soft'}
                    disabled={!unlocked}
                    onClick={() => void toggleDecor(item.id)}
                  >
                    {equipped ? 'Placed' : unlocked ? 'Place' : 'Locked'}
                  </Button>
                </div>
              )
            })}
          </div>
          {unlockedDecor.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--ms-muted)]">Record a feeling to open the first decoration.</p>
          ) : null}
        </GlassPanel>

        <GlassPanel className="p-5">
          <h2 className="font-semibold">Moments kept</h2>
          <div className="mt-3 space-y-3">
            {ACHIEVEMENTS.map((item) => {
              const earned = settings.unlocked.includes(item.id)
              return (
                <div key={item.id} className="rounded-2xl bg-white/70 px-3 py-3">
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-[var(--ms-muted)]">{earned ? item.description : 'This one can wait.'}</p>
                </div>
              )
            })}
          </div>
        </GlassPanel>

        <GlassPanel className="p-5">
          <h2 className="font-semibold">Atmosphere</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                onClick={() => void settings.setTheme(theme.id)}
                className={`touch-target rounded-full px-4 text-sm ${
                  settings.theme === theme.id ? 'bg-[linear-gradient(90deg,#ff7eb3,#ff4f9a)] text-white' : 'bg-white/80'
                }`}
              >
                {theme.label}
              </button>
            ))}
          </div>
          <Toggle
            label="Sound atmosphere"
            checked={settings.soundEnabled}
            onChange={(value) => void settings.update({ soundEnabled: value })}
          />
          <Toggle
            label="Reduce motion"
            checked={settings.reduceMotion}
            onChange={(value) => void settings.update({ reduceMotion: value })}
          />
          <Toggle
            label="Softer 3D effects"
            checked={settings.reduce3d}
            onChange={(value) => void settings.update({ reduce3d: value })}
          />
          <Toggle
            label="Keep everything on this device"
            checked={settings.privacyLocalOnly}
            onChange={(value) => void settings.update({ privacyLocalOnly: value })}
          />
        </GlassPanel>

        <GlassPanel className="p-5">
          <h2 className="font-semibold">Local AI</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--ms-muted)]">
            Models run in this browser. Journal pages are used only after you allow it.
          </p>
          <Button className="mt-4 w-full" onClick={() => navigate('/ai/models')}>
            Open model manager
          </Button>
        </GlassPanel>

        <GlassPanel className="p-5">
          <h2 className="font-semibold">Your data</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--ms-muted)]">
            MoodSpace stores moods and writing in this browser. Nothing is sent to a server.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Button className="flex-1" onClick={() => void download()}>
              Export JSON
            </Button>
            <Button tone="soft" className="flex-1" onClick={() => setConfirmDelete(true)}>
              Delete all personal data
            </Button>
          </div>
        </GlassPanel>
      </div>

      <BottomSheet open={confirmDelete} title="Delete everything?" onClose={() => setConfirmDelete(false)}>
        <p className="text-sm leading-6 text-[var(--ms-muted)]">
          This removes moods, journal pages, companion history, decorations, and settings from this device.
        </p>
        <div className="mt-5 flex gap-2">
          <Button tone="soft" className="flex-1" onClick={() => setConfirmDelete(false)}>
            Cancel
          </Button>
          <Button className="flex-1" onClick={() => void wipe()}>
            Delete
          </Button>
        </div>
      </BottomSheet>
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
