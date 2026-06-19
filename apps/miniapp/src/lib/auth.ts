// Auth token saqlash (sotuvchi himoyalangan so'rovlari uchun).

const KEY = 'addstore_token'
let token: string | null = localStorage.getItem(KEY)

export function setToken(t: string): void {
  token = t
  localStorage.setItem(KEY, t)
}

export function getToken(): string | null {
  return token
}

export function authHeaders(): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {}
}
