import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { ClockBadge } from '../../components/common/ClockBadge'
import { GlassPanel } from '../../components/common/GlassPanel'
import { InstallPanel } from '../../components/pwa/InstallPanel'
import { useInstallPrompt } from '../../hooks/useInstallPrompt'

export function InstallPage() {
  const navigate = useNavigate()
  const { canPrompt, installed, ios } = useInstallPrompt()

  return (
    <div className="app-scroll pointer-events-auto h-full px-4 pb-[calc(128px+var(--safe-bottom))] pt-[max(18px,var(--safe-top))] md:px-8 md:pt-28">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[var(--ms-accent)]">Install</p>
            <h1 className="mt-2 text-[28px] font-bold leading-tight">Put MoodSpace on your home screen</h1>
          </div>
          <ClockBadge compact />
        </div>

        <GlassPanel className="p-5">
          <InstallPanel compact />
        </GlassPanel>

        <GlassPanel className="p-5">
          <h2 className="font-semibold">Android Chrome</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-[var(--ms-muted)]">
            <li>Open MoodSpace in Chrome on your Android phone.</li>
            <li>Tap the in-app <span className="font-semibold text-[var(--ms-ink)]">Install App</span> button when Chrome offers it.</li>
            <li>If Chrome does not show that button, tap the three-dot menu.</li>
            <li>Choose <span className="font-semibold text-[var(--ms-ink)]">Install app</span> or <span className="font-semibold text-[var(--ms-ink)]">Add to Home screen</span>.</li>
            <li>Confirm Install. MoodSpace then opens in standalone mode, without the browser bar.</li>
          </ol>
        </GlassPanel>

        <GlassPanel className="p-5">
          <h2 className="font-semibold">iPhone Safari</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-[var(--ms-muted)]">
            <li>Open MoodSpace in Safari. Installation works from Safari, not from in-app browsers.</li>
            <li>Tap the Share button at the bottom of the screen.</li>
            <li>Scroll and tap <span className="font-semibold text-[var(--ms-ink)]">Add to Home Screen</span>.</li>
            <li>Keep the name MoodSpace, then tap <span className="font-semibold text-[var(--ms-ink)]">Add</span>.</li>
            <li>Open MoodSpace from the home screen icon. It launches full screen, like a native app.</li>
          </ol>
        </GlassPanel>

        <GlassPanel className="p-5">
          <h2 className="font-semibold">This device</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--ms-muted)]">
            {installed
              ? 'MoodSpace is already installed here.'
              : ios
                ? 'Safari uses Add to Home Screen. The Install App button opens these steps because iPhone Safari does not show a Chrome-style install prompt.'
                : canPrompt
                  ? 'Chrome is ready to install MoodSpace from the Install App button.'
                  : 'If the browser install prompt is not ready yet, use the Android Chrome menu after the production app has loaded.'}
          </p>
          <Button tone="soft" className="mt-4 w-full" onClick={() => navigate('/you')}>
            Back to You
          </Button>
        </GlassPanel>
      </div>
    </div>
  )
}
