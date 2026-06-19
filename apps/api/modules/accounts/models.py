"""Foydalanuvchi — Telegram orqali aniqlanadi (parolsiz)."""

from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """
    AbstractUser ustiga qurilgan — Django admin superuser'lari uchun
    `username`/`password` saqlanadi. Telegram foydalanuvchilari esa
    `telegram_id` orqali kiradi va paroli ishlatilmaydi.
    """

    telegram_id = models.BigIntegerField(
        unique=True,
        null=True,
        blank=True,
        db_index=True,
        verbose_name="Telegram ID",
    )
    phone = models.CharField(max_length=20, blank=True, verbose_name="Telefon")
    is_premium = models.BooleanField(default=False, verbose_name="Premium obuna")
    accepted_terms_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name="Shartlarni qabul qilgan sana",
    )

    class Meta:
        verbose_name = "Foydalanuvchi"
        verbose_name_plural = "Foydalanuvchilar"

    def __str__(self) -> str:
        if self.telegram_id:
            return f"{self.get_full_name() or self.username} (tg:{self.telegram_id})"
        return self.username
