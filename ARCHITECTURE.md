# AddStore — Telegram Savdo Platformasi · Arxitektura va Loyiha Rejasi

> **AddStore** — o'zbek tilidagi, sof Telegram ekotizimi uchun Mini App ko'rinishidagi ko'p-ijarachili (multi-tenant) savdo platformasi. Har bir tadbirkor o'z do'konini bir necha daqiqada qura oladi.
>
> Hujjat versiyasi: 1.2 · Sana: 2026-06-16

---

## 0. Mahsulot falsafasi (eslatma sifatida)

Texnik qarorlardan oldin — biznes prinsipi: **soddalik bizning yagona raqobat afzalligimiz**. PuzzleBot/Salebot "kuchli konstruktor" yo'lidan ketgan va shuning uchun oddiy sotuvchi uchun qiyin. Biz teskari yo'l: **sehrgar (wizard), konstruktor emas**. Sotuvchi dizayn qilmaydi — faqat mahsulotini kiritadi, tizim qolganini chiroyli qilib ko'rsatadi.

Bu falsafa kod darajasida shunday aks etadi:
- Murakkablik *yashiriladi* (progressive disclosure), *yo'qotilmaydi*.
- Har bir savdo turi (`Category`) = funksiyalarni yoqib/o'chiruvchi **shablon (template)**.
- Standart qiymatlar (sensible defaults) bilan to'ldirilgan — sotuvchi hech narsa o'zgartirmasa ham ishlaydi.

### Birinchi taassurot qoidasi ("jiz etib yoqtirib qolishi")
Sotuvchi do'konni birinchi marta ko'rganda **darhol oshiq bo'lishi** kerak. Buning uchun:
- Do'kon **hech qachon bo'sh ko'rinmaydi** — onboarding'da personaga mos namuna (demo) mahsulot/dizayn avtomatik joylashtiriladi, sotuvchi faqat o'zinikiga almashtiradi.
- Onboarding **personaga moslashadi** — bloger boshqa savol ko'radi, restoran boshqa.
- 1 daqiqada **tayyor, chiroyli, ulashsa bo'ladigan** do'kon — "men buni yasadim!" hissi.

---

## 0.5. Mijoz personalari va moslashuvchan yadro (asosiy qaror)

Platforma uchta turdagi sotuvchiga xizmat qiladi. Ular **nima sotishi** bilan emas, **qanday ishlashi** bilan farq qiladi:

| Persona | Kim | Asosiy ehtiyoj |
|---------|-----|----------------|
| 🏪 **Offline tadbirkor** | Gul do'koni, restoran, magazin | Manzil, ish vaqti, yetkazib berish, ombor — offline'ni online qilish |
| 📢 **Kanal / guruh sotuvchisi** | Telegram'da savdo qiluvchi | Kanalga tez ulashish, izoh/DM tartibsizligini buyurtmaga aylantirish |
| 🎬 **Bloger** | Auditoriyasi bor kontent-ishlab chiqaruvchi | Obunachilarni xaridorga aylantirish, raqamli mahsulot (kurs, fayl) sotish |

### Ikki o'qli (two-axis) model — moslashuvchanlikning yadrosi
Eski model bitta o'q (`Category`) edi. Yangi model **ikki mustaqil o'q**:

1. **`BusinessModel`** — *qanday ishlaydi* (offline | channel | blogger). Bu **fulfillment, ulashish, auditoriya** funksiyalarini belgilaydi.
2. **`Category`** — *nima sotadi* (flowers | food | clothing | digital | ...). Bu **mahsulot maydonlari**ni belgilaydi.

Ikkisi birlashib `Store.capabilities` (yoqilgan funksiyalar to'plami) ni hosil qiladi. Sotuvchi har doim faqat **o'ziga keraklisini** ko'radi:

| capability | Qachon yoqiladi |
|-----------|------------------|
| `working_hours`, `location` | BusinessModel = offline |
| `share_to_channel`, `inline_buy` | BusinessModel = channel \| blogger |
| `physical_delivery`, `stock` | ProductType = physical |
| `digital_delivery` (avtomatik fayl/link) | ProductType = digital |
| `booking_slots` | ProductType = service |
| `variants` / `modifiers` | Category = clothing / food |

`capabilities` = `BusinessModel` preset + `Category` preset → keyin sotuvchi xohlasa qo'lda o'zgartiradi (override). Mana shu — "moslashuvchanlik" texnik darajada.

---

## 1. Texnologik qarorlar (qat'iy belgilangan)

| Qatlam | Tanlov | Sabab |
|--------|--------|-------|
| **Monorepo** | pnpm (frontend) + uv (backend) | Polyglot: TS frontend + Python backend bitta repo |
| **Backend** | **Django + Django Ninja** | Pishgan, CRUD-kuchli, Pydantic tiplar, avto-OpenAPI, async |
| **Admin/moderatsiya** | **Django Admin** | Tekin back-office (Trust & Safety, do'kon tasdiqlash) |
| **Baza** | PostgreSQL + Django ORM | Munosabatli ma'lumot; ORM va migratsiya ichida |
| **Validatsiya** | Pydantic (Django Ninja) | Schema, tip-xavfsiz so'rov/javob |
| **Fon vazifalar** | Celery + Redis | Bildirishnoma, to'lov webhook, rassilka |
| **Telegram bot** | aiogram | Zamonaviy async Python bot |
| **Python boshqaruvi** | uv | Tez, zamonaviy paket/virtualenv |
| **Frontend** | React 18 + Vite + TypeScript | Tez, zamonaviy, Mini App standarti (SPA) |
| **Telegram SDK** | `@telegram-apps/sdk-react` | `@twa-dev/sdk` ning zamonaviy vorisi |
| **UI kutubxona** | `@telegram-apps/telegram-ui` | Native Telegram ko'rinish, light/dark avtomatik |
| **Server-state** | TanStack Query (React Query) | Kesh, qayta-fetch, optimistik yangilanish |
| **Client-state** | Zustand | Yengil, boilerplate'siz (savat, UI holati) |
| **Form** | React Hook Form + Zod | Validatsiya, performant |
| **Tip ko'prik** | OpenAPI → `openapi-typescript` | Django Ninja → frontend TS tiplari (avto) |
| **Animatsiya** | `lottie-react` | O'rdakcha va boshqa Lottie animatsiyalari |
| **Rasm saqlash** | Cloudflare R2 (S3-mos) | Arzon, CDN bilan, egress tekin |
| **Auth** | Telegram `initData` HMAC tekshiruvi | Parolsiz, Telegram-native |
| **Deploy** | Docker + (VPS yoki Railway/Fly.io) | Stateless API, oson skeylaш |

### Nega Modular Monolith (mikroservis emas)
Hozirgi bosqichda mikroservis = ortiqcha murakkablik (taqsimlangan tranzaksiya, tarmoq latency, DevOps yuki). Biz **modular monolith** quramiz: bitta deploy birligi, lekin ichida domenlar **toza ajratilgan** (bounded contexts). Har bir modul mustaqil — kelajakda yuk oshsa, istalgan modulni alohida servisga **og'riqsiz** ajratish mumkin. Bu — YAGNI va kelajak miqyosi o'rtasidagi optimal nuqta.

---

## 2. Monorepo strukturasi

```
business-webapp/
├─ apps/
│  ├─ miniapp/              # React Telegram Mini App (xaridor + sotuvchi paneli)
│  ├─ api/                  # NestJS backend (asosiy logika)
│  └─ bot/                  # grammY bot (yoki api ichidagi modul sifatida)
├─ packages/
│  ├─ shared/               # Zod schemalar, DTO tiplar, konstantalar, util
│  ├─ ui/                   # Umumiy React komponentlar (telegram-ui ustida)
│  └─ config/               # eslint, tsconfig, prettier umumiy konfiglar
├─ docker/                  # Dockerfile, docker-compose (postgres, redis)
├─ turbo.json
├─ pnpm-workspace.yaml
└─ package.json
```

`packages/shared` — eng muhim: front va back **bir xil tiplar va validatsiyani** ishlatadi. Backend `CreateProductSchema` ni eksport qiladi, frontend uni form validatsiyasida ishlatadi. Bitta haqiqat manbai (single source of truth).

---

## 3. Backend — Clean Architecture (NestJS)

### 3.1 Qatlamlar (Dependency Rule: ichkariga qarab oqadi)

```
┌──────────────────────────────────────────────────┐
│  Presentation   — Controllers, DTO, Guards, Pipes  │  ← HTTP/Telegram
├──────────────────────────────────────────────────┤
│  Application    — Use Cases (interactors), Ports   │  ← biznes oqim
├──────────────────────────────────────────────────┤
│  Domain         — Entities, Value Objects, Rules   │  ← sof biznes
├──────────────────────────────────────────────────┤
│  Infrastructure — Prisma, Redis, R2, Payme/Click   │  ← tashqi dunyo
└──────────────────────────────────────────────────┘
```

**Asosiy qoida (Dependency Inversion):** Domain va Application qatlamlari Infrastructure'ga **bog'liq emas**. Ular faqat *interfeyslarni* (Port) biladi. Masalan:

```ts
// domain/ports/product.repository.ts  (interfeys — domen biladi)
export interface ProductRepository {
  findById(storeId: StoreId, id: ProductId): Promise<Product | null>;
  save(product: Product): Promise<void>;
}

// infrastructure/persistence/prisma-product.repository.ts (implementatsiya)
@Injectable()
export class PrismaProductRepository implements ProductRepository { ... }
```

Bu — testlanuvchanlik (repository'ni mock qilish oson) va almashtiruvchanlik (Prisma'ni boshqasiga almashtirsa, domen o'zgarmaydi).

### 3.2 Modullar (Bounded Contexts)

Har bir modul o'z domeni, use-case'lari va infratuzilmasi bilan **mustaqil paket**:

```
apps/api/src/
├─ modules/
│  ├─ auth/            # Telegram initData tekshiruvi, JWT/sessiya
│  ├─ stores/          # Do'kon CRUD, multi-tenant izolyatsiya
│  ├─ catalog/         # Kategoriya (shablon), Mahsulot, Variant, Modifikator
│  ├─ orders/          # Buyurtma, savat, status oqimi
│  ├─ payments/        # Payme/Click adapterlari (Strategy pattern)
│  ├─ billing/         # Obuna, tarif rejalari, platforma daromadi
│  ├─ notifications/   # Bot orqali xabar (BullMQ navbat orqali)
│  ├─ distribution/    # Kanalga ulashish: post+buy tugma, inline mode, deep-link
│  ├─ media/           # Rasm yuklash, optimizatsiya, R2
│  └─ analytics/       # Statistika, buyurtma manbai (storefront|channel|inline)
├─ shared/             # Umumiy: PrismaService, RedisService, filtrlar, decorators
│  ├─ database/
│  ├─ guards/          # TelegramAuthGuard, StoreOwnerGuard
│  ├─ interceptors/    # Logging, transform, timeout
│  ├─ filters/         # Global exception filter
│  └─ decorators/      # @CurrentUser(), @CurrentStore()
├─ config/             # ConfigModule (env validatsiya Zod bilan)
└─ main.ts
```

Har bir modul ichki tuzilishi (masalan `catalog`):

```
catalog/
├─ domain/
│  ├─ entities/        product.entity.ts, category.entity.ts
│  ├─ value-objects/   money.vo.ts, slug.vo.ts
│  └─ ports/           product.repository.ts
├─ application/
│  ├─ use-cases/       create-product.usecase.ts, update-product.usecase.ts
│  └─ dto/             create-product.dto.ts (Zod'dan)
├─ infrastructure/
│  └─ persistence/     prisma-product.repository.ts
├─ presentation/
│  └─ catalog.controller.ts
└─ catalog.module.ts
```

### 3.3 Cross-cutting prinsiplar

- **Multi-tenancy:** har bir so'rovda `StoreOwnerGuard` `store_id` ni tekshiradi. Repository metodlari **majburan** `storeId` qabul qiladi — bir do'kon boshqasining ma'lumotini ko'ra olmaydi (xavfsizlikning #1 nuqtasi). Prisma middleware bilan avtomatik `store_id` filtri ham qo'shiladi (defense-in-depth).
- **Validatsiya:** barcha kiruvchi ma'lumot Zod schema orqali (`packages/shared`). NestJS `ZodValidationPipe`.
- **Xato boshqaruvi:** Domain xatolari (`ProductNotFoundError`) → global `ExceptionFilter` → toza HTTP javob. Hech qachon stack trace tashqariga chiqmaydi.
- **Logging:** strukturali (pino), har so'rovga `requestId`.
- **Idempotentlik:** to'lov webhook'lari va buyurtma yaratish idempotent (takroriy so'rov ikki marta ishlamaydi).

---

## 4. Ma'lumotlar bazasi — sxema va multi-tenancy

### 4.1 Asosiy jadvallar

```
User            id, telegram_id (uniq), name, phone, role, created_at
Store           id, owner_id→User, name, slug (uniq),
                business_model (offline|channel|blogger),   ← 1-o'q
                category_id→Category,                        ← 2-o'q
                logo_url, description, currency, is_active,
                capabilities JSONB,   ← yoqilgan funksiyalar (model+category dan)
                settings JSONB,       ← ish vaqti, manzil, yetkazish radiusi, kanal_id
                created_at
Category        id, key (flowers|food|clothing|digital|service|generic),
                name_uz, template_config JSONB
Product         id, store_id→Store, type (physical|digital|service),  ← yangi
                name, description, price (minor units!),
                images TEXT[], stock (nullable — digital uchun yo'q),
                is_active, position, created_at
DigitalAsset    id, product_id→Product, kind (file|link|code),  ← raqamli yetkazish
                url_or_file, auto_deliver (bool)
ProductVariant  id, product_id→Product, name (o'lcham/rang), price_delta, stock
Modifier        id, product_id→Product, name (qo'shimcha), price, is_required
Order           id, store_id→Store, customer_id→User, status,
                source (storefront|channel|inline),   ← qayerdan keldi (analitika)
                fulfillment (delivery|pickup|digital|manual),
                total (minor units), payment_status, payment_method,
                delivery_address JSONB, note, created_at
OrderItem       id, order_id→Order, product_id, name_snapshot, price_snapshot,
                qty, selected_modifiers JSONB
Payment         id, order_id→Order, provider, external_id, amount, status, raw JSONB
Subscription    id, store_id→Store, plan, amount, period, status, expires_at
```

### 4.2 Muhim qarorlar
- **Pul — minor units (tiyin) butun son sifatida.** Hech qachon `float`. `120000` so'm = `12000000` tiyin yoki so'mda butun son. Bu yaxlitlash xatolarini yo'q qiladi.
- **Snapshot:** `OrderItem` mahsulot nomi va narxini *nusxa* qilib saqlaydi — mahsulot keyin o'zgarsa, eski buyurtma o'zgarmaydi.
- **JSONB shablon:** `Category.template_config` qaysi funksiya yoqilganini saqlaydi:
  ```json
  {
    "has_variants": true, "has_modifiers": false,
    "has_stock": true, "has_working_hours": false,
    "has_delivery_slots": false
  }
  ```
- **Indexlar:** `store_id` har bir tenant jadvalida (multi-tenant so'rovlar uchun), `Order(store_id, status, created_at)` kompozit indeks, `User(telegram_id)` uniq.
- **Multi-tenancy strategiyasi:** boshlanishda **shared database, shared schema** + qat'iy `store_id` filtri. Bu eng arzon va boshqarish oson. Yuk juda oshsa — keyin partitioning yoki schema-per-tenant'ga o'tish mumkin (lekin hozir kerak emas — YAGNI).

---

## 5. Frontend — Feature-Sliced arxitektura

```
apps/miniapp/src/
├─ app/                 # Provider'lar, router, Telegram init, tema
├─ pages/               # Marshrutlar (route komponentlari)
│  ├─ storefront/       # XARIDOR: do'kon, mahsulot, savat, checkout
│  └─ admin/            # SOTUVCHI: onboarding wizard, mahsulot CRUD, buyurtmalar
├─ features/            # Biznes-funksiyalar (har biri mustaqil)
│  ├─ cart/             # savat logikasi (Zustand)
│  ├─ product-editor/   # mahsulot qo'shish/tahrirlash formi
│  ├─ store-onboarding/ # 3-qadamli wizard
│  └─ order-tracking/
├─ entities/            # Domen modellari frontda (Product, Store, Order)
├─ shared/
│  ├─ api/              # TanStack Query hook'lari, API client
│  ├─ ui/               # telegram-ui ustidagi umumiy komponentlar
│  ├─ lib/              # util, telegram SDK wrapper
│  └─ config/
└─ main.tsx
```

### Frontend prinsiplar
- **Mobile-first, telefon uchun.** Katta tugma, kam yozish, ko'p tanlash.
- **Tema (QAROR: yorqin = AddStore brendi, qorong'i = Telegram).**
  - **Light mode** = AddStore'ning *o'z brend uslubi* — "Major-inspired": oq fon + bitta ko'k gradient (`#39a3ff→#2070e6`) + oltin aksent (`#f5a623`). Doim yorqin, o'ynoqi, izchil.
  - **Dark mode** = Telegram `themeParams` — foydalanuvchining o'z tungi temasiga moslashadi (native).
  - **Intizomli palitra qoidasi:** 3 ta rang — oq (fon) + ko'k (amal) + oltin (faqat maxsus urg'u). Ikonkalar bir xil rangda. Sellmate kabi "har menyuga alohida rang" — TAQIQLANADI (bachkanalikning sababi).
- **Logo/brending — keyingi bosqichda.** Hozir placeholder bilan davom etamiz; funksiya va kod ustuvor. Eslatma: Telegram rasmiy logosini platforma brendi sifatida ishlatib bo'lmaydi (brand guidelines) — o'z logomiz kerak.
- **Animatsiya — Lottie/TGS.** Bo'sh holat, muvaffaqiyat, yuklanishda. `lottie-react` yoki `@lottiefiles/dotlottie-react`. Kam-kam, ma'noli joyda (bezak emas, feedback).
- **Optimistik UI.** Mahsulot qo'shilganda darhol ko'rinadi (TanStack Query optimistic update), keyin serverga yoziladi → tez his.
- **Code-splitting.** Sotuvchi paneli (`admin`) va xaridor (`storefront`) alohida bundle — xaridor og'ir admin kodini yuklamaydi.
- **Lottie animatsiyalari** kam-kam, ma'noli joyda: bo'sh holat ("hali mahsulot yo'q" — o'rdakcha), muvaffaqiyat (buyurtma berildi), yuklanish. Animatsiya — bezak emas, fikr-bildirish (feedback).
- **Skeleton loaders** — bo'sh ekran o'rniga.

---

## 6. Asosiy oqimlar (cross-cutting dizayn)

### 6.1 Auth — Telegram initData
1. Mini App ochiladi → Telegram `initData` (imzolangan) beradi.
2. Frontend uni backend'ga yuboradi.
3. Backend bot tokeni bilan HMAC-SHA256 imzoni **tekshiradi** (soxta initData o'tmaydi).
4. `telegram_id` bo'yicha User topiladi/yaratiladi → qisqa muddatli JWT yoki sessiya.
- Parol yo'q, ro'yxatdan o'tish yo'q — sof Telegram-native.

### 6.2 To'lov — Strategy pattern
```ts
interface PaymentProvider {
  createInvoice(order: Order): Promise<InvoiceResult>;
  verifyWebhook(payload: unknown, headers: Headers): PaymentEvent;
}
class PaymeProvider implements PaymentProvider { ... }
class ClickProvider implements PaymentProvider { ... }
```
Yangi provayder qo'shish = yangi klass, eski kod o'zgarmaydi (Open/Closed). Webhook'lar **BullMQ navbati** orqali idempotent qayta ishlanadi.

### 6.3 Bildirishnoma — navbat orqali
Buyurtma yaratilganda — HTTP javob darhol qaytadi, bot xabari **BullMQ job** sifatida fon rejimida yuboriladi. Bu API'ni tez va Telegram API cheklovlariga chidamli qiladi (rate limit, retry).

---

## 7. Performance prinsiplari

- **Pagination hamma joyda** (cursor-based, offset emas — katta jadvalda tez).
- **N+1 yo'q** — Prisma `include`/`select` aniq, dataloader pattern kerak bo'lsa.
- **Redis kesh** — do'kon sahifasi, kategoriya shablonlari (kam o'zgaradi).
- **Rasm** — R2 + CDN, yuklashda WebP optimizatsiya, responsive o'lchamlar.
- **API javob** — faqat kerakli maydon (DTO orqali), ortiqcha ma'lumot yo'q.
- **DB connection pooling** (Prisma + PgBouncer).
- **Frontend** — lazy load, virtualizatsiya uzun ro'yxatlarda, prefetch.

---

## 8. Miqyoslash yo'l xaritasi (scalability)

| Bosqich | Yuk | Yechim |
|---------|-----|--------|
| Start | <1k do'kon | Modular monolith, bitta Postgres, bitta API |
| O'sish | 1k–10k | API horizontal skeyl (stateless), Redis kesh, read replica |
| Katta | 10k+ | Og'ir modulni (masalan `notifications`) alohida servisga ajratish, DB partitioning `store_id` bo'yicha |

Asos: API **stateless** (sessiya Redis'da), shuning uchun istalgancha nusxa ko'paytirish mumkin. Modullar toza ajratilgan — ajratish og'riqsiz.

---

## 9. Bosqichma-bosqich qurilish rejasi

### Bosqich 0 — Poydevor (1-hafta)
- [ ] Monorepo (pnpm + Turbo), TS/eslint/prettier konfiglari
- [ ] Docker compose: Postgres + Redis
- [ ] Prisma schema + birinchi migratsiya
- [ ] NestJS skeleti, ConfigModule (env Zod validatsiya)
- [ ] Mini App skeleti (Vite + telegram-ui), Telegram init

### Bosqich 1 — MVP (2-3 hafta)
- [ ] Auth: Telegram initData tekshiruvi
- [ ] Onboarding wizard: tur tanlash → do'kon nomi → logo
- [ ] Mahsulot CRUD (rasm + nom + narx), R2 yuklash
- [ ] Xaridor: do'kon sahifasi → savat → buyurtma
- [ ] Bot bildirishnoma (yangi buyurtma → sotuvchiga)
- [ ] To'lov: hozircha "naqd / keyin"

### Bosqich 2 — Tijoriylashtirish (2-3 hafta)
- [ ] Payme + Click integratsiyasi (Strategy + webhook navbati)
- [ ] Buyurtma status oqimi (CRM-lite)
- [ ] Obuna tizimi (billing modul) — platforma daromadi
- [ ] Kategoriya shablonlari: variant (kiyim), modifikator (ovqat)

### Bosqich 3 — Yetuklik
- [ ] Yetkazib berish integratsiyasi (Yandex/lokal)
- [ ] Analitika paneli
- [ ] Lottie animatsiyalar, bo'sh holatlar, polish
- [ ] Ko'p-tilli (uz/ru)

---

## 10. Clean Code konvensiyalari

- **SOLID** — ayniqsa Single Responsibility (har use-case bitta ish) va Dependency Inversion (portlar).
- **Nomlash** — niyatni ochuvchi nom (`CreateProductUseCase`, `MoneyVO`), qisqartmasiz.
- **Funksiya** — kichik, bitta abstraksiya darajasi, side-effect aniq.
- **Domen toza** — biznes qoidalari entity/value-object ichida, controller'da emas.
- **DTO ≠ Entity** — tashqi shakl ichki modeldan ajratilgan.
- **Test** — domain va use-case birlik testlari (mock repository), kritik oqimlarga e2e.
- **Konventsional commit** + CI (lint, typecheck, test) har PR'da.
- **Hech qanday "magic number"** — konstantalar `shared`'da.

---

## Xulosa

Bu arxitektura uchta narsani bir vaqtda ta'minlaydi:
1. **Tezkor start** — modular monolith, bitta deploy, kichik jamoa boshqaradi.
2. **Toza kod** — qatlamli, testlanuvchan, domen tashqi dunyodan ajratilgan.
3. **Kelajak miqyosi** — stateless, modullar og'riqsiz ajratiladi, DB strategiyasi bosqichma-bosqich.

Va eng muhimi — texnik murakkablik **ichkarida** qoladi, sotuvchi ko'radigan yuza esa maksimal **sodda**.
