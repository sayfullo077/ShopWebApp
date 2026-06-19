"""Auth API — Telegram initData orqali kirish."""

from django.conf import settings
from ninja import Router, Schema

from .auth import validate_init_data
from .models import User
from .security import make_token

router = Router(tags=["auth"])


class AuthIn(Schema):
    init_data: str


class AuthOut(Schema):
    id: int
    telegram_id: int | None
    name: str
    token: str


@router.post("/telegram", response={200: AuthOut, 401: dict})
def auth_telegram(request, payload: AuthIn):
    data = validate_init_data(payload.init_data, settings.TELEGRAM_BOT_TOKEN)
    if data is None or "user" not in data:
        return 401, {"detail": "initData yaroqsiz"}

    tg = data["user"]
    user, _ = User.objects.get_or_create(
        telegram_id=tg["id"],
        defaults={
            "username": tg.get("username") or f"tg{tg['id']}",
            "first_name": tg.get("first_name", ""),
            "last_name": tg.get("last_name", ""),
        },
    )
    name = user.get_full_name() or user.username
    return 200, {
        "id": user.id,
        "telegram_id": user.telegram_id,
        "name": name,
        "token": make_token(user.id),
    }


@router.post("/dev", response={200: AuthOut, 404: dict})
def auth_dev(request):
    """DEV-ONLY: brauzerda admin panelni sinash uchun token (faqat DEBUG)."""
    if not settings.DEBUG:
        return 404, {"detail": "Topilmadi"}
    user, _ = User.objects.get_or_create(
        username="dev_seller",
        defaults={"telegram_id": 999000001, "first_name": "Dev Sotuvchi"},
    )
    name = user.get_full_name() or user.username
    return 200, {
        "id": user.id,
        "telegram_id": user.telegram_id,
        "name": name,
        "token": make_token(user.id),
    }
