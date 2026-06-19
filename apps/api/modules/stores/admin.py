from django.contrib import admin

from .models import Store


@admin.register(Store)
class StoreAdmin(admin.ModelAdmin):
    list_display = ("name", "owner", "business_model", "category", "status", "created_at")
    list_filter = ("status", "business_model", "category")
    search_fields = ("name", "slug", "owner__username")
    readonly_fields = ("capabilities", "created_at")
    actions = ["approve_stores", "suspend_stores"]

    @admin.action(description="Tanlangan do'konlarni faollashtirish")
    def approve_stores(self, request, queryset):
        updated = queryset.update(status=Store.Status.ACTIVE)
        self.message_user(request, f"{updated} ta do'kon faollashtirildi.")

    @admin.action(description="Tanlangan do'konlarni to'xtatish")
    def suspend_stores(self, request, queryset):
        updated = queryset.update(status=Store.Status.SUSPENDED)
        self.message_user(request, f"{updated} ta do'kon to'xtatildi.")
