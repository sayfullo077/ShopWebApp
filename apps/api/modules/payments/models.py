"""To'lov, obuna va do'konning to'lov kalitlari.

Model A (obuna): har do'kon o'z Payme/Click merchant kalitlarini ulaydi,
pul to'g'ridan-to'g'ri do'kon hisobiga tushadi. Platforma obunadan daromad oladi.
"""

from django.db import models


class Payment(models.Model):
    class Provider(models.TextChoices):
        PAYME = "payme", "Payme"
        CLICK = "click", "Click"
        CASH = "cash", "Naqd"

    class Status(models.TextChoices):
        PENDING = "pending", "Kutilmoqda"
        PAID = "paid", "To'langan"
        FAILED = "failed", "Xato"
        REFUNDED = "refunded", "Qaytarilgan"

    order = models.ForeignKey(
        "orders.Order", on_delete=models.CASCADE, related_name="payments"
    )
    provider = models.CharField(max_length=10, choices=Provider.choices)
    external_id = models.CharField(max_length=128, blank=True, db_index=True)
    amount = models.BigIntegerField()
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    raw = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "To'lov"
        verbose_name_plural = "To'lovlar"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.get_provider_display()} — {self.amount}"


class StorePaymentCredential(models.Model):
    """Do'konning o'z merchant kalitlari (Model A).

    NOTE: `secret_key` ishlab chiqarishda shifrlangan holda saqlanishi shart.
    """

    store = models.ForeignKey(
        "stores.Store", on_delete=models.CASCADE, related_name="payment_credentials"
    )
    provider = models.CharField(max_length=10, choices=Payment.Provider.choices)
    merchant_id = models.CharField(max_length=128)
    secret_key = models.TextField(blank=True, help_text="Shifrlanishi kerak (TODO)")
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = "Do'kon to'lov kaliti"
        verbose_name_plural = "Do'kon to'lov kalitlari"
        unique_together = ("store", "provider")

    def __str__(self) -> str:
        return f"{self.store.name} — {self.get_provider_display()}"


class Subscription(models.Model):
    """Platforma daromadi — do'kon obunasi."""

    class Plan(models.TextChoices):
        FREE = "free", "Boshlang'ich"
        PRO = "pro", "Pro"

    class Period(models.TextChoices):
        MONTH = "month", "Oylik"
        YEAR = "year", "Yillik"

    class Status(models.TextChoices):
        ACTIVE = "active", "Faol"
        EXPIRED = "expired", "Tugagan"
        CANCELLED = "cancelled", "Bekor qilingan"

    store = models.ForeignKey(
        "stores.Store", on_delete=models.CASCADE, related_name="subscriptions"
    )
    plan = models.CharField(max_length=10, choices=Plan.choices, default=Plan.FREE)
    amount = models.BigIntegerField(default=0)
    period = models.CharField(max_length=6, choices=Period.choices, default=Period.MONTH)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.ACTIVE)
    expires_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = "Obuna"
        verbose_name_plural = "Obunalar"

    def __str__(self) -> str:
        return f"{self.store.name} — {self.get_plan_display()}"
