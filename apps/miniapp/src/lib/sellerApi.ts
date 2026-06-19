// Sotuvchi (admin) API — himoyalangan so'rovlar.

import { authHeaders, setToken } from './auth'

export interface AdminProduct {
  id: number
  type: 'physical' | 'digital' | 'service'
  name: string
  price: number // minor units (tiyin)
  compare_at_price: number | null
  stock: number | null
  is_active: boolean
  is_pinned: boolean
}

export interface AdminStore {
  id: number
  name: string
  slug: string
  business_model: 'offline' | 'channel' | 'blogger'
  category: string | null
  status: string
  capabilities: Record<string, boolean>
  products: AdminProduct[]
}

export interface Category {
  key: string
  name_uz: string
}

async function authed<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...(options.headers ?? {}),
    },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail ?? `Xato (${res.status})`)
  }
  return res.status === 204 ? (undefined as T) : res.json()
}

/** DEV: brauzerda admin panelni sinash uchun token oladi. */
export async function devLogin(): Promise<boolean> {
  const res = await fetch('/api/auth/dev', { method: 'POST' })
  if (!res.ok) return false
  const data = await res.json()
  setToken(data.token)
  return true
}

export function fetchMyStore(): Promise<{ has_store: boolean; store: AdminStore | null }> {
  return authed('/api/seller/store')
}

export function fetchStores(): Promise<AdminStore[]> {
  return authed('/api/seller/stores')
}

export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch('/api/seller/categories')
  return res.json()
}

export async function fetchStoreCategories(): Promise<Category[]> {
  return authed('/api/seller/store/categories')
}

export async function addStoreCategory(categoryKey: string): Promise<Category> {
  return authed('/api/seller/store/categories', {
    method: 'POST',
    body: JSON.stringify({ category_key: categoryKey })
  })
}

export async function removeStoreCategory(categoryKey: string): Promise<void> {
  return authed(`/api/seller/store/categories/${categoryKey}`, { method: 'DELETE' })
}

export interface StoreCreateInput {
  name: string
  business_model: string
  category_key: string
  description?: string
  support_phone?: string
  referral?: string
  logo?: string // data-URL yoki http havola (ixtiyoriy)
}

export function createStore(input: StoreCreateInput): Promise<AdminStore> {
  return authed('/api/seller/store', { method: 'POST', body: JSON.stringify(input) })
}

export interface ProductInput {
  name: string
  price: number // minor units (tiyin)
  compare_at_price?: number | null
  stock?: number | null
  type?: string
  is_pinned?: boolean
  custom_category_id?: number | null
}

export function createProduct(input: ProductInput): Promise<AdminProduct> {
  return authed('/api/seller/products', { method: 'POST', body: JSON.stringify(input) })
}

export function updateProduct(id: number, input: ProductInput): Promise<AdminProduct> {
  return authed(`/api/seller/products/${id}`, { method: 'PATCH', body: JSON.stringify(input) })
}

export function deleteProduct(id: number): Promise<void> {
  return authed(`/api/seller/products/${id}`, { method: 'DELETE' })
}

// --- Reyting (leaderboard) -------------------------------------------------

export interface LbRow {
  rank: number
  name: string
  owner: string
  slug: string
  sales: number
  is_me: boolean
}

export interface Leaderboard {
  period: string
  top: LbRow[]
  me: { rank: number | null; sales: number; stores_count: number } | null
}

export function fetchLeaderboard(period: string): Promise<Leaderboard> {
  return authed(`/api/leaderboard?period=${period}`)
}

// --- Profil, sozlama, premium ----------------------------------------------

export interface Me {
  name: string
  telegram_id: number | null
  is_premium: boolean
  store_count: number
  store_limit: number // 0 = cheksiz
  product_count: number
  product_limit: number // 0 = cheksiz
  category_limit: number
}

export function fetchMe(): Promise<Me> {
  return authed('/api/seller/me')
}

export interface StoreUpdateInput {
  name?: string
  description?: string
  delivery_fee?: number // tiyin
}

export function updateStore(input: StoreUpdateInput): Promise<AdminStore> {
  return authed('/api/seller/store', { method: 'PATCH', body: JSON.stringify(input) })
}

export function togglePremium(): Promise<{ is_premium: boolean }> {
  return authed('/api/seller/premium/toggle', { method: 'POST' })
}

// --- Custom Kategoriyalar (Mahsulot kategoriyalari) ---

export interface CustomCategory {
  id: number
  name: string
}

export async function fetchCustomCategories(): Promise<CustomCategory[]> {
  return authed('/api/seller/store/custom-categories')
}

export async function createCustomCategory(name: string): Promise<CustomCategory> {
  return authed('/api/seller/store/custom-categories', {
    method: 'POST',
    body: JSON.stringify({ name })
  })
}

export async function updateCustomCategory(id: number, name: string): Promise<CustomCategory> {
  return authed(`/api/seller/store/custom-categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ name })
  })
}

export async function deleteCustomCategory(id: number): Promise<void> {
  return authed(`/api/seller/store/custom-categories/${id}`, { method: 'DELETE' })
}
