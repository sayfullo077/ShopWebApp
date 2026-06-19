import { useEffect } from 'react'
import { getWebApp } from '../lib/telegram'

interface Props {
  text: string
  onClick: () => void
  disabled?: boolean
  busy?: boolean
}

/**
 * Asosiy amal tugmasi.
 * - Telegram ichida: native MainButton (pastda, Telegram uslubida).
 * - Brauzerda (dev): oddiy gradient tugma.
 */
export default function PrimaryButton({ text, onClick, disabled, busy }: Props) {
  const wa = getWebApp()

  useEffect(() => {
    if (!wa) return
    const mb = wa.MainButton
    mb.setText(text)
    if (disabled) mb.disable()
    else mb.enable()
    if (busy) mb.showProgress()
    else mb.hideProgress()
    mb.show()

    const handler = () => {
      if (!disabled && !busy) onClick()
    }
    mb.onClick(handler)
    return () => {
      mb.offClick(handler)
      mb.hide()
    }
  }, [wa, text, disabled, busy, onClick])

  if (wa) return null // Telegram MainButton ko'rsatadi

  return (
    <div className="bottombar">
      <button className="bigbtn" disabled={disabled || busy} onClick={onClick}>
        {busy ? 'Yuborilmoqda…' : text}
      </button>
    </div>
  )
}
