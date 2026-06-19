# AddStore

O'zbek tilidagi, Telegram Mini App ko'rinishidagi ko'p-ijarachili savdo platformasi.
Har bir tadbirkor (offline do'kon, kanal sotuvchisi, bloger) o'z do'konini bir necha
daqiqada qura oladi. To'liq reja — [ARCHITECTURE.md](ARCHITECTURE.md).

## Struktura (monorepo)
```
apps/
  api/        # Django + Django Ninja backend (REST/OpenAPI), Django Admin = moderatsiya
  miniapp/    # React + Vite frontend (Telegram Mini App)
docker-compose.yml  # Postgres + Redis (yoki lokal Postgres)
```

## Tez ishga tushirish

```bash
# Backend (Django) — http://localhost:8000
cd apps/api
cp .env.example .env
uv sync
uv run python manage.py migrate
uv run python manage.py seed_categories
uv run python manage.py createsuperuser   # Django Admin uchun
uv run python manage.py runserver

# Frontend (Vite) — http://localhost:5173  (/api → backend'ga proxy)
cd apps/miniapp
pnpm install
pnpm dev
```

## Asosiy manzillar
- `http://localhost:5173` — Mini App (do'kon vitrinasi)
- `http://localhost:8000/api/docs` — OpenAPI hujjati
- `http://localhost:8000/admin/` — Django Admin (back-office, moderatsiya)

## Stack
Backend: Django 5, Django Ninja, PostgreSQL, Celery+Redis, aiogram ·
Frontend: React 18, Vite, TanStack Query, telegram-apps SDK/UI ·
Pul: minor units (tiyin) butun son.
