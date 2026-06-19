from django.contrib import admin

from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("name_snapshot", "price_snapshot", "qty", "selected_modifiers")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("id", "store", "customer", "status", "payment_status", "total", "created_at")
    list_filter = ("status", "payment_status", "source", "fulfillment", "store")
    search_fields = ("id", "store__name")
    inlines = [OrderItemInline]
