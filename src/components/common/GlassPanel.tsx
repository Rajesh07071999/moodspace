import type { ReactNode } from 'react'

export function GlassPanel({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={`glass rounded-[28px] ${className}`}>{children}</div>
}
