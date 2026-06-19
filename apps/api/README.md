# AddStore API (Django + Django Ninja)

Telegram savdo platformasi backend'i. Har bir modul (`modules/<app>`) =
alohida domen (bounded context).

## Talablar
- Python 3.12+ va [uv](https://github.com/astral-sh/uv)
- PostgreSQL 14+ (lokal yoki `docker compose up -d db`)
- Redis (Celery uchun; dev'da `CELERY_TASK_ALWAYS_EAGER=True` bo'lgani uchun shart emas)

## Ishga tushirish

```bash
# 1. Muhit faylini tayyorlang
cp .env.example .env        # kerakli qiymatlarni to'ldiring

# 2. Baza (lokal Postgres'da bir marta)
#    CREATE USER addstore WITH PASSWORD 'addstore' CREATEDB;
#    CREATE DATABASE addstore OWNER addstore;

# 3. Bog'liqliklar va migratsiya
uv sync
uv run python manage.py migrate

# 4. Admin uchun superuser (Django Admin = moderatsiya paneli)
uv run python manage.py createsuperuser

# 5. Server
uv run python manage.py runserver
```

## Muhim manzillar
- `GET /api/health` — tizim holati
- `/api/docs` — interaktiv OpenAPI hujjati
- `/admin/` — Django Admin (back-office, moderatsiya)

## Struktura
```
config/        # Django loyiha (settings, urls, api)
  api.py       # Django Ninja — barcha modul routerlari shu yerga ulanadi
modules/       # Bounded context'lar
  accounts/    # Foydalanuvchi (Telegram-native)
  stores/      # Do'kon (multi-tenant)
  catalog/     # Kategoriya, mahsulot, variant
  orders/      # Buyurtma
  payments/    # To'lov (Payme/Click)
  moderation/  # Trust & Safety
```
