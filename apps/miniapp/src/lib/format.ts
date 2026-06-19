// Pul minor units (tiyin) sifatida saqlanadi: 1 so'm = 100 tiyin.
// Payme/Click API'lari ham tiyinda ishlaydi. Ko'rsatishda so'mga aylantiramiz.

export function formatPrice(minor: number, currency = "UZS"): string {
  const major = Math.round(minor / 100)
  const grouped = major.toLocaleString("ru-RU") // bo'sh joy bilan: 120 000
  const suffix = currency === "UZS" ? "so'm" : currency
  return `${grouped} ${suffix}`
}
