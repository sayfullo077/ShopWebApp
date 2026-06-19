"""Buyurtma va uning elementlari.

OrderItem mahsulot nomi/narxini NUSXALAB (snapshot) saqlaydi — mahsulot
keyin o'zgarsa yoki o'chsa ham eski buyurtma buzilmaydi.
"""

from django.conf import settings
from django.db import models


class Order(models.Model):
    class Status(models.TextChoices):
        NEW = "new", "Yangi"
        CONFIRMED = "confirmed", "Tasdiqlangan"
        PREPARING = "preparing", "Tayyorlanmoqda"
        DELIVERING = "delivering", "Yo'lda"
        DELIVERED = "delivered", "Yetkazildi"
        CANCELLED = "cancelled", "Bekor qilingan"

    class Source(models.TextChoices):
        STOREFRONT = "storefront", "Do'kon sahifasi"
        CHANNEL = "channel", "Kanal"
        INLINE = "inline", "Inline"

    class Fulfillment(models.TextChoices):
        DELIVERY = "delivery", "Yetkazib berish"
        PICKUP = "pickup", "Olib ketish"
        DIGITAL = "digital", "Raqamli yuborish"
        MANUAL = "manual", "Qo'lda"

    class PaymentStatus(models.TextChoices):
        PENDING = "pending", "Kutilmoqda"
        PAID = "paid", "To'langan"
        FAILED = "failed", "Xato"
        REFUNDED = "refunded", "Qaytarilgan"

    store = models.ForeignKey(
        "stores.Store", on_delete=models.CASCADE, related_name="orders", db_index=True
    )
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name="orders"
    )

    status = models.CharField(max_length=12, choices=Status.choices, default=Status.NEW)
    source = models.CharField(
        max_length=12, choices=Source.choices, default=Source.STOREFRONT
    )
    fulfillment = models.CharField(
        max_length=12, choices=Fulfillment.choices, default=Fulfillment.DELIVERY
    )

    delivery_fee = models.BigIntegerField(default=0, help_text="Yetkazib berish haqi — minor units")
    total = models.BigIntegerField(default=0, help_text="Jami (mahsulot + yetkazish) — minor units")
    payment_status = models.CharField(
        max_length=10, choices=PaymentStatus.choices, default=PaymentStatus.PENDING
    )
    payment_method = models.CharField(max_length=20, blank=True)

    delivery_address = models.JSONField(default=dict, blank=True)
    note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Buyurtma"
        verbose_name_plural = "Buyurtmalar"
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["store", "status", "created_at"])]

    def __str__(self) -> str:
        return f"#{self.pk} — {self.store.name}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(
        "catalog.Product", on_delete=models.SET_NULL, null=True, blank=True
    )
    name_snapshot = models.CharField(max_length=200)
    price_snapshot = models.BigIntegerField(help_text="Buyurtma paytidagi narx (nusxa)")
    qty = models.PositiveIntegerField(default=1)
    selected_modifiers = models.JSONField(default=list, blank=True)

    class Meta:
        verbose_name = "Buyurtma elementi"
        verbose_name_plural = "Buyurtma elementlari"

    def __str__(self) -> str:
        return f"{self.name_snapshot} × {self.qty}"
