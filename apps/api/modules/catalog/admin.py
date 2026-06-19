from django.contrib import admin

from .models import Category, DigitalAsset, Modifier, Product, ProductVariant


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name_uz", "key")


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 0


class ModifierInline(admin.TabularInline):
    model = Modifier
    extra = 0


class DigitalAssetInline(admin.TabularInline):
    model = DigitalAsset
    extra = 0


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "store", "type", "price", "stock", "is_active", "is_pinned")
    list_filter = ("type", "is_active", "is_pinned", "store")
    search_fields = ("name", "description")
    list_editable = ("is_active", "is_pinned")
    inlines = [ProductVariantInline, ModifierInline, DigitalAssetInline]
