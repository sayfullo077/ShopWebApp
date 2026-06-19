"""Katalog: kategoriya (shablon), mahsulot, variant, modifikator, raqamli aktiv.

Pul HAMMA joyda butun son (minor units — tiyin) sifatida saqlanadi.
Hech qachon float ishlatilmaydi (yaxlitlash xatosini oldini olish uchun).
"""

from django.db import models


class Category(models.Model):
    """Savdo turi = funksiyalarni yoqib/o'chiruvchi shablon.

    `template_config` qaysi imkoniyat yoqilishini belgilaydi, masalan:
        {"has_variants": true, "has_modifiers": false, "has_stock": true}
    """

    class Key(models.TextChoices):
        FLOWERS = "flowers", "Gullar"
        FOOD = "food", "Oziq-ovqat / Fast-food"
        CLOTHING = "clothing", "Kiyim"
        SHOES = "shoes", "Poyabzal"
        ELECTRONICS = "electronics", "Elektronika"
        BEAUTY = "beauty", "Go'zallik / Kosmetika"
        HOME = "home", "Uy-ro'zg'or buyumlari"
        KIDS = "kids", "Bolalar tovarlari"
        ACCESSORIES = "accessories", "Aksessuarlar"
        JEWELRY = "jewelry", "Zargarlik / Bijuteriya"
        SPORT = "sport", "Sport tovarlari"
        BOOKS = "books", "Kitob / Kanstovar"
        HEALTH = "health", "Salomatlik / Dorixona"
        AUTO = "auto", "Avto tovarlar"
        FURNITURE = "furniture", "Mebel"
        PETS = "pets", "Uy hayvonlari"
        HANDMADE = "handmade", "Hunarmandchilik (Handmade)"
        DIGITAL = "digital", "Raqamli (kurs, fayl)"
        SERVICE = "service", "Xizmat / bron"
        GENERIC = "generic", "Boshqa tovar"

    key = models.CharField(max_length=20, choices=Key.choices, unique=True)
    name_uz = models.CharField(max_length=64)
    template_config = models.JSONField(default=dict, blank=True)

    class Meta:
        verbose_name = "Kategoriya"
        verbose_name_plural = "Kategoriyalar"

    def __str__(self) -> str:
        return self.name_uz


class Product(models.Model):
    """Do'kon mahsuloti. `store` orqali multi-tenant ajratiladi."""

    class Type(models.TextChoices):
        PHYSICAL = "physical", "Jismoniy tovar"
        DIGITAL = "digital", "Raqamli"
        SERVICE = "service", "Xizmat"

    store = models.ForeignKey(
        "stores.Store",
        on_delete=models.CASCADE,
        related_name="products",
        db_index=True,
    )
    custom_category = models.ForeignKey(
        "CustomCategory",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="products"
    )
    type = models.CharField(max_length=10, choices=Type.choices, default=Type.PHYSICAL)
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)

    price = models.BigIntegerField(help_text="Narx — minor units (tiyin/so'm butun son)")
    compare_at_price = models.BigIntegerField(
        null=True,
        blank=True,
        help_text="Eski narx — chegirma ko'rsatish uchun (ustidan chiziladi)",
    )

    images = models.JSONField(default=list, blank=True)
    stock = models.IntegerField(
        null=True,
        blank=True,
        help_text="Ombor soni. Raqamli mahsulotda bo'sh (cheksiz)",
    )
    is_active = models.BooleanField(default=True)
    is_pinned = models.BooleanField(default=False, help_text="Tepaga chiqarilgan (featured)")
    position = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Mahsulot"
        verbose_name_plural = "Mahsulotlar"
        ordering = ["-is_pinned", "position", "-created_at"]
        indexes = [models.Index(fields=["store", "is_active"])]

    def __str__(self) -> str:
        return self.name


class ProductVariant(models.Model):
    """O'lcham/rang varianti (kiyim shabloni)."""

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="variants")
    name = models.CharField(max_length=100)
    price_delta = models.BigIntegerField(default=0, help_text="Asosiy narxga qo'shimcha")
    stock = models.IntegerField(null=True, blank=True)

    class Meta:
        verbose_name = "Variant"
        verbose_name_plural = "Variantlar"

    def __str__(self) -> str:
        return f"{self.product.name} — {self.name}"


class Modifier(models.Model):
    """Qo'shimcha (ovqat shabloni): qo'shimcha go'sht, pishloq..."""

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="modifiers")
    name = models.CharField(max_length=100)
    price = models.BigIntegerField(default=0)
    is_required = models.BooleanField(default=False)

    class Meta:
        verbose_name = "Modifikator"
        verbose_name_plural = "Modifikatorlar"

    def __str__(self) -> str:
        return self.name


class DigitalAsset(models.Model):
    """Raqamli mahsulot tarkibi — to'lovdan keyin avtomatik yuboriladi."""

    class Kind(models.TextChoices):
        FILE = "file", "Fayl"
        LINK = "link", "Havola"
        CODE = "code", "Kod / kalit"

    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name="digital_assets"
    )
    kind = models.CharField(max_length=10, choices=Kind.choices)
    payload = models.TextField(help_text="Fayl URL, havola yoki kod")
    auto_deliver = models.BooleanField(default=True)

    class Meta:
        verbose_name = "Raqamli aktiv"
        verbose_name_plural = "Raqamli aktivlar"

    def __str__(self) -> str:
        return f"{self.get_kind_display()} — {self.product.name}"


class CustomCategory(models.Model):
    """Do'konning o'z kategoriyalari - mahsulotlarga bog'lanadi"""
    store = models.ForeignKey(
        "stores.Store",
        on_delete=models.CASCADE,
        related_name="custom_categories"
    )
    name = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Custom Kategoriya"
        verbose_name_plural = "Custom Kategoriyalar"
        ordering = ["created_at"]
        unique_together = [["store", "name"]]

    def __str__(self):
        return f"{self.store.name} - {self.name}"
