import { useEffect, useState } from 'react'
import {
  getInstallState,
  promptInstall,
  subscribeInstall,
  type InstallState,
} from '../pwa/install'

const EMPTY: InstallState = {
  canPrompt: false,
  installed: false,
  ios: false,
  standalone: false,
}

export function useInstallPrompt() {
  const [state, setState] = useState<InstallState>(() =>
    typeof window === 'undefined' ? EMPTY : getInstallState(),
  )

  useEffect(() => {
    const sync = () => setState(getInstallState())
    sync()
    return subscribeInstall(sync)
  }, [])

  return { ...state, promptInstall }
}
