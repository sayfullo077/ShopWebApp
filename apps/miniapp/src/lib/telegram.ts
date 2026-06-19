// Telegram WebApp — Telegram ichida `window.Telegram.WebApp` mavjud bo'ladi.
// Brauzerda (dev) yo'q — shu sababli hammasi xavfsiz (guard bilan).

export interface TgMainButton {
  setText(text: string): TgMainButton
  show(): TgMainButton
  hide(): TgMainButton
  enable(): TgMainButton
  disable(): TgMainButton
  showProgress(leaveActive?: boolean): TgMainButton
  hideProgress(): TgMainButton
  onClick(cb: () => void): TgMainButton
  offClick(cb: () => void): TgMainButton
}

interface TgThemeParams {
  bg_color?: string
  secondary_bg_color?: string
  text_color?: string
  hint_color?: string
  button_color?: string
}

export interface TgWebApp {
  initData: string
  colorScheme: 'light' | 'dark'
  themeParams: TgThemeParams
  MainButton: TgMainButton
  ready(): void
  expand(): void
  onEvent(event: string, cb: () => void): void
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TgWebApp }
  }
}

export function getWebApp(): TgWebApp | undefined {
  return window.Telegram?.WebApp
}

function applyTheme(wa: TgWebApp): void {
  const root = document.documentElement
  root.dataset.theme = wa.colorScheme
  const tp = wa.themeParams || {}
  const set = (name: string, val?: string) => {
    if (val) root.style.setProperty(name, val)
  }
  set('--tg-bg', tp.bg_color)
  set('--tg-secondary-bg', tp.secondary_bg_color)
  set('--tg-text', tp.text_color)
  set('--tg-hint', tp.hint_color)
}

/** Telegram'ni ishga tushiradi. initData (auth uchun) va isTelegram qaytaradi. */
export function initTelegram(): { initData: string | null; isTelegram: boolean } {
  const wa = getWebApp()
  if (wa) {
    wa.ready()
    wa.expand()
    applyTheme(wa)
    wa.onEvent('themeChanged', () => applyTheme(wa))
    return { initData: wa.initData || null, isTelegram: true }
  }

  // Dev: ?dark=1 bilan dark mode'ni brauzerda sinab ko'rish
  if (new URLSearchParams(location.search).get('dark') === '1') {
    document.documentElement.dataset.theme = 'dark'
  }
  return { initData: null, isTelegram: false }
}
