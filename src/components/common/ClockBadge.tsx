import { useNow } from '../../hooks/useNow'
import { formatClock } from '../../utils/dates'

export function ClockBadge({ compact = false }: { compact?: boolean }) {
  const now = useNow()
  const hours = now.getHours() % 12
  const minutes = now.getMinutes()
  const seconds = now.getSeconds()
  const hourAngle = hours * 30 + minutes * 0.5
  const minuteAngle = minutes * 6
  const secondAngle = seconds * 6

  return (
    <div className="glass flex shrink-0 items-center gap-2 rounded-full px-2.5 py-2 min-[390px]:gap-3 min-[390px]:px-3">
      <div className="relative h-11 w-11 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff,#ffd6e8)] shadow-inner">
        <span className="absolute left-1/2 top-1/2 h-[2px] w-[11px] origin-left rounded-full bg-[var(--ms-ink)]" style={{ transform: `translateY(-50%) rotate(${hourAngle - 90}deg)` }} />
        <span className="absolute left-1/2 top-1/2 h-[2px] w-[15px] origin-left rounded-full bg-[var(--ms-accent)]" style={{ transform: `translateY(-50%) rotate(${minuteAngle - 90}deg)` }} />
        <span className="absolute left-1/2 top-1/2 h-px w-[16px] origin-left bg-[#ff9ec8]" style={{ transform: `translateY(-50%) rotate(${secondAngle - 90}deg)` }} />
        <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--ms-accent)]" />
      </div>
      <div>
        <p className="whitespace-nowrap text-[15px] font-bold leading-none tracking-tight text-[var(--ms-ink)]">{formatClock(now)}</p>
        {compact ? null : (
          <p className="mt-1 whitespace-nowrap text-[12px] font-medium text-[var(--ms-muted)]">
            {now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
          </p>
        )}
      </div>
    </div>
  )
}
