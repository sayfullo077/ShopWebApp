# CLAUDE.md — AddStore loyihasi uchun yo'riqnoma

> Bu fayl Claude har bir sessiyada **avtomatik o'qiydi**. Maqsad: loyihani qayta-qayta
> qidirmasdan ishlash → token tejaladi. Egasi **Python dasturchi**, React/TS ni bilmaydi —
> shuning uchun frontend o'zgarishlarini **to'liq, xatosiz, tushuntirib** bajarish kerak.

## Til va uslub
- Foydalanuvchi bilan **o'zbekcha** muloqot. Kod izohlari ham o'zbekcha (mavjud uslubga mos).
- O'zgarish kichik bo'lsa — butun faylni emas, faqat kerakli qismni o'qish/tahrirlash.
- React kodi yozganda **mavjud namunaga taqlid qil** (pastdagi "Pattern"larga qara).

---

## 1. Loyiha nima
**AddStore** — Telegram Mini App ko'rinishidagi, o'zbekcha, ko'p-ijarachili (multi-tenant)
savdo platformasi. Har bir tadbirkor 1 daqiqada do'kon quradi. Falsafa: **sehrgar (wizard),
konstruktor emas** — sotuvchi dizayn qilmaydi, faqat mahsulot kiritadi.

Batafsil mahsulot rejasi: `ARCHITECTURE.md` (faqat kerak bo'lsa o'qi — uzun).

---

## 2. Monorepo tuzilishi
```
BusinessWebApp/
├─ apps/
│  ├─ miniapp/         # FRONTEND — React 18 + Vite + TypeScript (pnpm)
│  └─ api/             # BACKEND  — Django 5 + Django Ninja (uv, Python 3.10)
├─ ARCHITECTURE.md     # to'liq mahsulot/texnik reja
└─ CLAUDE.md           # (shu fayl)
```
- Frontend paketlari: **pnpm** (`apps/miniapp`). Backend: **uv** (`apps/api`).
- Dev'da frontend `/api/*` so'rovlarini `localhost:8000` (Django) ga proxy qiladi
  (`apps/miniapp/vite.config.ts`).

---

## 3. FRONTEND — `apps/miniapp/src/`

### 3.1 Ikki ilova bitta bundle ichida
`main.tsx` URL ga qarab ikki ildizdan birini ko'rsatadi:
- `?store=<slug>` bo'lsa → **`App.tsx`** (xaridor vitrinasi / storefront).
- Aks holda → **`seller/SellerApp.tsx`** (sotuvchi admin paneli).
- Telegram ichida — to'liq ekran; brauzerda (dev) — `components/DeviceFrame.tsx` telefon ramkasi.

### 3.2 Papkalar
| Yo'l | Vazifa |
|------|--------|
| `App.tsx` | Xaridor vitrinasi (storefront) — ekran almashinuvi `useState<Screen>` bilan |
| `screens/` | Xaridor ekranlari: `Cart.tsx`, `Checkout.tsx`, `Success.tsx` |
| `seller/` | Sotuvchi ekranlari (pastga qara) |
| `components/` | Umumiy: `TabBar`, `PrimaryButton`, `KebabMenu`, `DeviceFrame`, `BackButton` |
| `lib/` | Mantiq: API, auth, format, telegram, theme, hooks |
| `*.css` | Stillar — global CSS klasslar (CSS Modules EMAS) |

### 3.3 `seller/` ekranlari
| Fayl | Vazifa |
|------|--------|
| `SellerApp.tsx` | Asosiy orkestrator: tablar (`top/hub/premium/info`) + overlay (onboarding/dashboard) |
| `Home.tsx` | "Top" tab — reyting (leaderboard), balans, "Do'kon qo'shish" tugmasi |
| `HubScreen.tsx` | "Hub" tab — sotuvchi do'konlari ro'yxati |
| `Onboarding.tsx` | Do'kon yaratish wizardi (do'kon turi, kategoriya, nom...) |
| `Dashboard.tsx` | Bitta do'kon ichidagi mahsulot CRUD |
| `ProductForm.tsx` | Mahsulot qo'shish/tahrirlash formasi |
| `PremiumScreen.tsx`, `InfoScreen.tsx` | Premium va profil tablari |

### 3.4 `lib/` — muhim yordamchilar
| Fayl | Eksportlar | Eslatma |
|------|-----------|---------|
| `api.ts` | `fetchStore`, `authTelegram`, `createOrder`, tiplar (`Store`, `Product`) | Xaridor (ochiq) API |
| `sellerApi.ts` | `createStore`, `fetchStores`, `fetchCategories`, `createProduct`, `fetchLeaderboard`, `fetchMe`... + tiplar | Sotuvchi (himoyalangan) API |
| `auth.ts` | `setToken`, `getToken`, `authHeaders` | Token `localStorage`('addstore_token')da |
| `format.ts` | `formatPrice(minor, currency)` | Pulni ko'rsatish |
| `telegram.ts` | `initTelegram`, `getWebApp` | Telegram SDK ko'prigi |
| `theme.ts` | `applyStoredTheme` | Light/dark |
| `useCountUp.ts` | `useCountUp(target)` | Raqam animatsiyasi |

### 3.5 Texnologiyalar / kutubxonalar
- **React 18** + **Vite** + **TypeScript**.
- **TanStack Query** (`@tanstack/react-query`) — server holati: `useQuery`/`useMutation`.
  `QueryClient` `main.tsx` da. Cheklar: `retry:1`, `refetchOnWindowFocus:false`.
- **lucide-react** — ikonkalar (emoji o'rniga). Misol: `import { Wallet } from 'lucide-react'`.
- **@telegram-apps/sdk-react** + **telegram-ui** — Telegram native.
- Routing yo'q (URL param bilan oddiy almashtirish). Redux yo'q.

### 3.6 Stillar (CSS)
- **Global CSS fayllar**, klass nomlari bilan (CSS Modules / Tailwind EMAS).
- Har bir soha o'z faylida: `storefront.css`, `screens.css`, `seller.css`, `home.css`,
  `shell.css`, `index.css`. Komponent shu fayldan `import '../home.css'` qiladi.
- Ranglar **CSS o'zgaruvchilari**: `var(--text)`, `var(--bg)`, `var(--border)`,
  `var(--blue)`, `var(--accent)` — light/dark uchun. Yangi rang qo'shma, mavjudini ishlat.
- Klass nomlash: qisqa prefiks — `hm-` (home), `sf-` (storefront), `sel-` (onboarding/seller),
  `scr-` (umumiy ekran). Mavjud klassga ergash.

### 3.7 Ortga tugmasi — `components/BackButton.tsx`
- Mo'jaz, **to'liq bosiladigan** pill (ikonka + "Orqaga" matni bitta `<button>`).
  `tone="light"` (och fon, ko'k) yoki `tone="dark"` (rangli header, shaffof oq).
- Sotuvchi ekranlarida ishlatiladi: Onboarding, Dashboard (`dark`), HubScreen
  (HubStoreMenu/Settings/ComingSoon), ProductForm — odatda `<div className="sel-topbar">`
  ichida, sarlavha esa `<h2 className="sel-h2">`.
- ⚠️ Eski `scr-top`/`scr-back` (faqat ‹ ikonka bosiladigan, uzun blok) uslubidan voz kechildi —
  yangi ekranlarda `BackButton` ishlat. (Xaridor `screens/` hali eski uslubda.)

---

## 4. BACKEND — `apps/api/` (Django + Ninja)
- Ilovalar: `config/` (sozlama) + `modules/<app>/` (accounts, stores, catalog, orders,
  payments, moderation).
- API yig'iladi: `config/api.py` — har modul `Router` ni ulaydi. Endpoint prefikslari:
  `/api/auth`, `/api/seller`, `/api/leaderboard`, `/api/stores`.
- Sotuvchi API: `modules/stores/seller_api.py` (TokenAuth, multi-tenant izolyatsiya).
- Modellar: `modules/stores/models.py` (`Store`), `modules/catalog/models.py` (`Category`,`Product`).
- Bepul tarif cheklari `seller_api.py` da: `FREE_PRODUCT_LIMIT=20`, `FREE_STORE_LIMIT=1`,
  `FREE_CATEGORY_LIMIT=5`.

---

## 5. ⚠️ MUHIM QOIDALAR (xato qilmaslik uchun)

1. **Pul = minor units (tiyin).** 1 so'm = 100 tiyin. Backend, frontend tiplari, Payme/Click —
   hammasi tiyinda. Ko'rsatishda `formatPrice()` so'mga aylantiradi. Hech qachon narxni
   to'g'ridan-to'g'ri so'mda saqlama.

2. **`business_model` faqat shu 3 qiymat:** `'offline' | 'channel' | 'blogger'`
   (backend `Store.BusinessModel`, `stores/models.py`). Frontend yuborayotgan
   `business_model` shu enumga **aniq mos** bo'lishi shart, aks holda backend rad etadi.
   Label (ko'rinadigan matn) erkin, lekin **key shu uchtadan biri**.

3. **Frontend tип ↔ backend Schema mos bo'lsin.** `sellerApi.ts`/`api.ts` dagi interfeyslar
   `seller_api.py`/`stores` Ninja `Schema` lariga mos. Backendda maydon o'zgartirsang —
   frontend tipini ham yangila (hozircha qo'lda; kelajakda OpenAPI'dan avto).

4. **Telegram vs brauzer.** `PrimaryButton` Telegram ichida native `MainButton` ko'rsatadi,
   brauzerda oddiy tugma. Dev'da auth `devLogin()` (`/api/auth/dev`) orqali token oladi.

5. **Migratsiyasiz yangi maydon:** `Store.settings` (JSON) — yangi ixtiyoriy maydonlarni
   (masalan `support_phone`, `referral`, `logo` data-URL) shu yerga saqlaymiz, model
   ustuni qo'shmasdan. `Onboarding` → `createStore` → `seller_api.create_store` shu
   uslubda ishlaydi. Rasm 256px gacha kichraytirilib data-URL sifatida boradi.

---

## 6. Dev workflow (Claude uchun)
- **Frontend ishga tushirish:** `preview_start` (name: `miniapp`, port 5173) —
  Bash bilan EMAS, `.claude/launch.json` orqali. Tekshirish: `preview_snapshot`/
  `preview_screenshot`/`preview_click` (chiroyli telefon ramkada chiqadi).
- **O'zgarish UI da ko'rinsa — har doim preview bilan tekshir**, foydalanuvchidan
  qo'lda tekshirishni so'rama.
- **Lint/build:** `pnpm --dir apps/miniapp lint` / `build` (kerak bo'lsa).
- **Backend:** `apps/api` da Django Ninja; `uv` bilan boshqariladi.

---

## 7. Tez-tez bo'ladigan vazifalar — qayerga qarash
| Vazifa | Fayl(lar) |
|--------|-----------|
| Do'kon yaratish formasi (turlar, maydonlar) | `seller/Onboarding.tsx` |
| Reyting / bosh ekran | `seller/Home.tsx` + `home.css` |
| Mahsulot qo'shish/tahrir | `seller/ProductForm.tsx`, `seller/Dashboard.tsx` |
| Xaridor vitrinasi ko'rinishi | `App.tsx` + `storefront.css` |
| Savat / buyurtma berish | `screens/Cart.tsx`, `Checkout.tsx` + `screens.css` |
| Pastki tablar | `components/TabBar.tsx` |
| Yangi API chaqiruv (sotuvchi) | `lib/sellerApi.ts` (+ backend `seller_api.py`) |
| Ranglar / umumiy stillar | tegishli `*.css`, CSS o'zgaruvchilari |
