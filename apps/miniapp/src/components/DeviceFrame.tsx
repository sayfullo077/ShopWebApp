import type { ReactNode } from 'react'

/**
 * Telefon ramkasi — faqat brauzer (dev) uchun, tayyor mahsulotni telefon
 * ko'rinishida ko'rsatadi. Telegram ichida ishlatilmaydi (u to'liq ekran).
 *
 * `transform` fixed elementlarni (TabBar, tugmalar) ramka ichida ushlab turadi.
 */
export default function DeviceFrame({ children }: { children: ReactNode }) {
  return (
    <div className="device-wrap">
      <div className="device">
        <div className="device-notch" />
        <div className="device-vp">{children}</div>
      </div>
    </div>
  )
}
