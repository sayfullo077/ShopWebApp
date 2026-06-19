// Backend bilan aloqa — tiplar va so'rovlar.
// Keyinchalik bu tiplar OpenAPI'dan avtomatik generatsiya qilinadi.

export interface Product {
  id: number
  type: 'physical' | 'digital' | 'service'
  name: string
  description: string
  price: number // minor units (tiyin)
  compare_at_price: number | null
  images: string[]
  stock: number | null
  is_pinned: boolean
}

export interface Store {
  name: string
  slug: string
  business_model: 'offline' | 'channel' | 'blogger'
  category: string | null
  logo_url: string
  description: string
  currency: string
  capabilities: Record<string, boolean>
  delivery_fee: number // minor units (tiyin)
  products: Product[]
}

export async function fetchStore(slug: string): Promise<Store> {
  const res = await fetch(`/api/stores/${slug}`)
  if (!res.ok) throw new Error(`Do'kon topilmadi (${res.status})`)
  return res.json()
}

export interface AuthResult {
  id: number
  telegram_id: number | null
  name: string
  token: string
}

// Telegram initData orqali kirish. initData bo'lmasa (brauzer) — null.
export async function authTelegram(initData: string): Promise<AuthResult | null> {
  const res = await fetch('/api/auth/telegram', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ init_data: initData }),
  })
  if (!res.ok) return null
  return res.json()
}

export interface CreateOrderInput {
  items: { product_id: number; qty: number }[]
  fulfillment: 'delivery' | 'pickup'
  customer_name: string
  customer_phone: string
  address?: string
  note?: string
}

export interface OrderResult {
  id: number
  status: string
  total: number
  payment_status: string
}

export async function createOrder(
  slug: string,
  input: CreateOrderInput,
): Promise<OrderResult> {
  const res = await fetch(`/api/stores/${slug}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail ?? `Buyurtma xatosi (${res.status})`)
  }
  return res.json()
}
