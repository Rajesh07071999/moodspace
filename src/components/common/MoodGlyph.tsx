import type { MoodId } from '../../types'

const FACES: Record<
  MoodId,
  { fill: string; cheek: string; ink: string }
> = {
  happy: { fill: '#ffd36a', cheek: '#ff8fb8', ink: '#5a2a18' },
  calm: { fill: '#8ee0d8', cheek: '#ff9ec8', ink: '#1f4a46' },
  sad: { fill: '#d7b6ff', cheek: '#ff9ec8', ink: '#3b2460' },
  anxious: { fill: '#ff9ec4', cheek: '#ff6fa3', ink: '#5a2140' },
  tired: { fill: '#ffc39a', cheek: '#ff9a7a', ink: '#5a3224' },
}

export function MoodGlyph({
  mood,
  className = '',
  sticker = true,
}: {
  mood: MoodId
  className?: string
  sticker?: boolean
}) {
  const face = FACES[mood]
  return (
    <svg viewBox="0 0 72 72" className={`h-full w-full ${className}`} aria-hidden>
      {sticker ? <circle cx="36" cy="36" r="34" fill="#ffffff" /> : null}
      <circle cx="36" cy="36" r="28" fill={face.fill} />
      <ellipse cx="36" cy="20" rx="12" ry="6" fill="#ffffff" opacity="0.28" />
      <ellipse cx="24" cy="40" rx="5.2" ry="3.2" fill={face.cheek} opacity="0.9" />
      <ellipse cx="48" cy="40" rx="5.2" ry="3.2" fill={face.cheek} opacity="0.9" />
      {mood === 'happy' ? (
        <>
          <circle cx="27" cy="31" r="3.1" fill={face.ink} />
          <circle cx="45" cy="31" r="3.1" fill={face.ink} />
          <circle cx="28.2" cy="30" r="1" fill="#ffffff" />
          <circle cx="46.2" cy="30" r="1" fill="#ffffff" />
          <path d="M24 42c5 9 19 9 24 0" stroke={face.ink} strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M54 16l1.4 3.2 3.4.3-2.6 2.2.8 3.3L54 23.2 50.9 25l.8-3.3-2.6-2.2 3.4-.3z" fill="#ffffff" />
        </>
      ) : null}
      {mood === 'calm' ? (
        <>
          <path d="M22 32c4-5 9-5 13 0M37 32c4-5 9-5 13 0" stroke={face.ink} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M26 44c6 4 14 4 20 0" stroke={face.ink} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <circle cx="56" cy="18" r="2.2" fill="#ffffff" />
        </>
      ) : null}
      {mood === 'sad' ? (
        <>
          <circle cx="27" cy="32" r="3.1" fill={face.ink} />
          <circle cx="45" cy="32" r="3.1" fill={face.ink} />
          <path d="M22 28c3-3 7-3 10 0M40 28c3-3 7-3 10 0" stroke={face.ink} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M25 47c5-6 17-6 22 0" stroke={face.ink} strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <ellipse cx="27" cy="40" rx="2" ry="3.2" fill="#7ec8ff" />
        </>
      ) : null}
      {mood === 'anxious' ? (
        <>
          <circle cx="27" cy="31" r="3.4" fill={face.ink} />
          <circle cx="45" cy="31" r="3.4" fill={face.ink} />
          <circle cx="28.3" cy="29.8" r="1.1" fill="#ffffff" />
          <circle cx="46.3" cy="29.8" r="1.1" fill="#ffffff" />
          <path d="M22 27c3-4 8-4 11 0M39 27c3-4 8-4 11 0" stroke={face.ink} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M26 45c3-2 5 2 8 0s5 2 8 0 5 2 8 0" stroke={face.ink} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </>
      ) : null}
      {mood === 'tired' ? (
        <>
          <path d="M22 32h12M38 32h12" stroke={face.ink} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M26 45h20" stroke={face.ink} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M50 18c4 1 6 4 5 7" stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      ) : null}
    </svg>
  )
}
