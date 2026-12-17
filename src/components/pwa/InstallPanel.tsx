import { Download } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useInstallPrompt } from '../../hooks/useInstallPrompt'
import { useUiStore } from '../../store/uiStore'
import { Button } from '../common/Button'

export function InstallPanel({ compact = false }: { compact?: boolean }) {
  const navigate = useNavigate()
  const showToast = useUiStore((state) => state.showToast)
  const { canPrompt, installed, ios, promptInstall } = useInstallPrompt()

  const install = async () => {
    const outcome = await promptInstall()
    if (outcome === 'accepted') showToast('MoodSpace is on your home screen.')
    else if (outcome === 'dismissed') showToast('Install was closed. You can try again anytime.')
    else navigate('/install')
  }

  if (installed) {
    return (
      <div>
        <h2 className="font-semibold">Install MoodSpace</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--ms-muted)]">
          This copy is already running as an installed app on this device.
        </p>
        {compact ? null : (
          <Button tone="soft" className="mt-4 w-full" onClick={() => navigate('/install')}>
            View install guide
          </Button>
        )}
      </div>
    )
  }

  return (
    <div>
      <h2 className="font-semibold">Install MoodSpace</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--ms-muted)]">
        Add MoodSpace to your home screen and open it like a regular app, without browser tabs.
      </p>
      <div className="mt-4 flex flex-col gap-2">
        <Button className="w-full" onClick={() => void install()}>
          <Download size={16} />
          Install App
        </Button>
        <Button tone="soft" className="w-full" onClick={() => navigate('/install')}>
          {ios ? 'iPhone Safari steps' : 'Android and iPhone guide'}
        </Button>
      </div>
      {!canPrompt && !ios ? (
        <p className="mt-3 text-xs leading-5 text-[var(--ms-muted)]">
          Chrome shows the install prompt after the app is served over HTTPS or localhost. If the
          button opens the guide, use Chrome’s Install app or Add to Home screen menu.
        </p>
      ) : null}
    </div>
  )
}
