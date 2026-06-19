from django.contrib import admin

from .models import Payment, StorePaymentCredential, Subscription


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("id", "order", "provider", "amount", "status", "created_at")
    list_filter = ("provider", "status")
    search_fields = ("external_id", "order__id")


@admin.register(StorePaymentCredential)
class StorePaymentCredentialAdmin(admin.ModelAdmin):
    list_display = ("store", "provider", "merchant_id", "is_active")
    list_filter = ("provider", "is_active")


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ("store", "plan", "period", "status", "expires_at")
    list_filter = ("plan", "status", "period")
