"""Trust & Safety: shikoyatlar va moderatsiya.

Django Admin shu modellar uchun tayyor ko'rib-chiqish paneli beradi.
"""

from django.conf import settings
from django.db import models


class Report(models.Model):
    class Reason(models.TextChoices):
        PROHIBITED = "prohibited", "Taqiqlangan mahsulot"
        FRAUD = "fraud", "Firibgarlik"
        SPAM = "spam", "Spam"
        OTHER = "other", "Boshqa"

    class Status(models.TextChoices):
        OPEN = "open", "Ochiq"
        REVIEWED = "reviewed", "Ko'rib chiqilgan"
        ACTION_TAKEN = "action_taken", "Chora ko'rilgan"
        DISMISSED = "dismissed", "Rad etilgan"

    store = models.ForeignKey(
        "stores.Store", on_delete=models.CASCADE, related_name="reports"
    )
    reporter = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True
    )
    reason = models.CharField(max_length=12, choices=Reason.choices, default=Reason.OTHER)
    detail = models.TextField(blank=True)
    status = models.CharField(max_length=14, choices=Status.choices, default=Status.OPEN)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Shikoyat"
        verbose_name_plural = "Shikoyatlar"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.get_reason_display()} — {self.store.name}"
