import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from './Button'

interface Props {
  children: ReactNode
}

interface State {
  message: string | null
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { message: null }

  static getDerivedStateFromError(error: Error): State {
    return { message: error.message || 'This screen could not open.' }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  render() {
    if (this.state.message) {
      return (
        <div className="flex h-[100dvh] items-center justify-center bg-[var(--ms-bg)] px-6 text-center text-[var(--ms-ink)]">
          <div className="max-w-sm">
            <h1 className="text-2xl font-bold">This screen could not open</h1>
            <p className="mt-3 text-sm leading-6 text-[var(--ms-muted)]">{this.state.message}</p>
            <Button className="mt-6 w-full" onClick={() => window.location.reload()}>
              Reload
            </Button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
