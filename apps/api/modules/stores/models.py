"""Do'kon — platformaning multi-tenant yadrosi.

Har bir do'kon `business_model` (qanday ishlaydi) va `category` (nima sotadi)
o'qlari bilan belgilanadi. Ikkisidan `capabilities` hosil bo'ladi.
"""

from django.conf import settings
from django.db import models

from .services import build_capabilities


class Store(models.Model):
    class BusinessModel(models.TextChoices):
        OFFLINE = "offline", "Offline tadbirkor"
        CHANNEL = "channel", "Kanal / guruh sotuvchisi"
        BLOGGER = "blogger", "Bloger / kreator"

    class Status(models.TextChoices):
        PENDING_REVIEW = "pending_review", "Ko'rib chiqilmoqda"
        ACTIVE = "active", "Faol"
        SUSPENDED = "suspended", "Vaqtincha to'xtatilgan"
        BANNED = "banned", "Bloklangan"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="stores",
    )
    name = models.CharField(max_length=120)
    slug = models.SlugField(max_length=120, unique=True, db_index=True)

    business_model = models.CharField(
        max_length=10, choices=BusinessModel.choices, default=BusinessModel.OFFLINE
    )
    category = models.ForeignKey(
        "catalog.Category",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="stores",
    )
    categories = models.ManyToManyField(
        "catalog.Category",
        blank=True,
        related_name="store_selections",
        help_text="Do'kon tanlagan kategoriyalar"
    )

    logo_url = models.URLField(blank=True)
    description = models.TextField(blank=True)
    currency = models.CharField(max_length=8, default="UZS")

    status = models.CharField(
        max_length=16, choices=Status.choices, default=Status.PENDING_REVIEW
    )
    capabilities = models.JSONField(default=dict, blank=True)
    settings = models.JSONField(
        default=dict, blank=True, help_text="Ish vaqti, manzil, yetkazish radiusi, kanal_id..."
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Do'kon"
        verbose_name_plural = "Do'konlar"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.name

    def refresh_capabilities(self) -> None:
        """business_model + category asosida capabilities'ni qayta hisoblaydi."""
        category_key = self.category.key if self.category else None
        self.capabilities = build_capabilities(self.business_model, category_key)

    def save(self, *args, **kwargs):
        # capabilities bo'sh bo'lsa — presetdan avtomatik to'ldiriladi.
        if not self.capabilities:
            self.refresh_capabilities()
        super().save(*args, **kwargs)
