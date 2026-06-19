from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ("username", "telegram_id", "phone", "is_staff", "is_active")
    search_fields = ("username", "telegram_id", "phone", "first_name", "last_name")
    fieldsets = UserAdmin.fieldsets + (
        ("Telegram", {"fields": ("telegram_id", "phone", "accepted_terms_at")}),
    )
