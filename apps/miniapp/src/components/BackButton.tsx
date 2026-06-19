import { ChevronLeft } from 'lucide-react'

interface Props {
  onClick: () => void
  label?: string
  /** 'light' — och fon uchun (ko'k pill); 'dark' — rangli header uchun (shaffof oq). */
  tone?: 'light' | 'dark'
}

/**
 * Mo'jaz, to'liq bosiladigan "Orqaga" tugmasi (ikonka + matn bitta button).
 * Onboarding (light) va Dashboard rangli header (dark) da ishlatiladi.
 */
export default function BackButton({ onClick, label = 'Orqaga', tone = 'light' }: Props) {
  return (
    <button
      type="button"
      className={`back-btn ${tone === 'dark' ? 'on-dark' : ''}`}
      onClick={onClick}
    >
      <ChevronLeft size={17} strokeWidth={2.6} />
      <span>{label}</span>
    </button>
  )
}
