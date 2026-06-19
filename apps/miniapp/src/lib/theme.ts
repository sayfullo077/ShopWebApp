// Tema rejimi — qo'lda almashtirish (kebab menyu). Telegram temasini bekor qiladi.

const KEY = 'addstore_theme'

export type ThemeMode = 'light' | 'dark'

export function getThemeMode(): ThemeMode {
  const stored = localStorage.getItem(KEY) as ThemeMode | null
  if (stored) return stored
  return (document.documentElement.dataset.theme as ThemeMode) || 'light'
}

export function setThemeMode(mode: ThemeMode): void {
  localStorage.setItem(KEY, mode)
  document.documentElement.dataset.theme = mode
}

export function toggleTheme(): ThemeMode {
  const next: ThemeMode = getThemeMode() === 'dark' ? 'light' : 'dark'
  setThemeMode(next)
  return next
}

// Startda saqlangan tanlovni qo'llaydi.
export function applyStoredTheme(): void {
  const stored = localStorage.getItem(KEY) as ThemeMode | null
  if (stored) document.documentElement.dataset.theme = stored
}
