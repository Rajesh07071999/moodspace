import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

interface ButtonProps {
  children: ReactNode
  tone?: 'primary' | 'ghost' | 'soft'
  className?: string
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  onClick?: () => void
}

export function Button({
  children,
  tone = 'primary',
  className = '',
  disabled,
  type = 'button',
  onClick,
}: ButtonProps) {
  const tones = {
    primary:
      'bg-[linear-gradient(90deg,#ff7eb3,#ff4f9a)] text-white shadow-[0_12px_24px_rgba(255,79,154,0.32)]',
    ghost: 'bg-transparent text-[var(--ms-ink)]',
    soft: 'bg-white/90 text-[var(--ms-ink)] shadow-[0_8px_16px_rgba(232,74,138,0.1)]',
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      className={`touch-target inline-flex items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold disabled:opacity-50 ${tones[tone]} ${className}`}
    >
      {children}
    </motion.button>
  )
}
