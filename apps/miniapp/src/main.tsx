import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { initTelegram } from './lib/telegram'
import { applyStoredTheme } from './lib/theme'
import { authTelegram } from './lib/api'
import { setToken } from './lib/auth'
import DeviceFrame from './components/DeviceFrame'
import './index.css'
import App from './App.tsx'
import SellerApp from './seller/SellerApp.tsx'

// Telegram'ni ishga tushiramiz (tema, initData). Brauzerda xavfsiz o'tadi.
const { initData, isTelegram } = initTelegram()
applyStoredTheme() // qo'lda tanlangan tema (kebab) Telegram temasini bekor qiladi
if (initData) {
  authTelegram(initData)
    .then((u) => {
      if (u) setToken(u.token)
    })
    .catch(() => {})
}

// Marshrut: ?store=<slug> → xaridor vitrinasi; aks holda sotuvchi bosh ekrani.
const storeSlug = new URLSearchParams(location.search).get('store')
const content = storeSlug ? <App slug={storeSlug} /> : <SellerApp />

// Telegram ichida — to'liq ekran. Brauzerda (dev) — telefon ramkasi.
const root = isTelegram ? content : <DeviceFrame>{content}</DeviceFrame>

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>{root}</QueryClientProvider>
  </StrictMode>,
)
