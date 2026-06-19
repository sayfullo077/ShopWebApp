"""Kategoriya shablonlarini yaratadi (idempotent).

Ishlatish:  uv run python manage.py seed_categories
"""

from django.core.management.base import BaseCommand

from modules.catalog.models import Category

CATEGORIES = [
    {
        "key": "flowers",
        "name_uz": "Gullar",
        "template_config": {
            "has_stock": True, "has_delivery_slots": True, "has_gift_card": True,
            "has_variants": False, "has_modifiers": False,
        },
    },
    {
        "key": "food",
        "name_uz": "Oziq-ovqat / Fast-food",
        "template_config": {
            "has_modifiers": True, "has_working_hours": True, "has_delivery_radius": True,
            "has_variants": False,
        },
    },
    {
        "key": "clothing",
        "name_uz": "Kiyim",
        "template_config": {"has_variants": True, "has_stock": True},
    },
    {
        "key": "shoes",
        "name_uz": "Poyabzal",
        "template_config": {"has_variants": True, "has_stock": True},
    },
    {
        "key": "electronics",
        "name_uz": "Elektronika",
        "template_config": {"has_variants": True, "has_stock": True},
    },
    {
        "key": "beauty",
        "name_uz": "Go'zallik / Kosmetika",
        "template_config": {"has_stock": True},
    },
    {
        "key": "home",
        "name_uz": "Uy-ro'zg'or buyumlari",
        "template_config": {"has_stock": True},
    },
    {
        "key": "kids",
        "name_uz": "Bolalar tovarlari",
        "template_config": {"has_variants": True, "has_stock": True},
    },
    {
        "key": "accessories",
        "name_uz": "Aksessuarlar",
        "template_config": {"has_stock": True},
    },
    {
        "key": "jewelry",
        "name_uz": "Zargarlik / Bijuteriya",
        "template_config": {"has_stock": True},
    },
    {
        "key": "sport",
        "name_uz": "Sport tovarlari",
        "template_config": {"has_variants": True, "has_stock": True},
    },
    {
        "key": "books",
        "name_uz": "Kitob / Kanstovar",
        "template_config": {"has_stock": True},
    },
    {
        "key": "health",
        "name_uz": "Salomatlik / Dorixona",
        "template_config": {"has_stock": True},
    },
    {
        "key": "auto",
        "name_uz": "Avto tovarlar",
        "template_config": {"has_stock": True},
    },
    {
        "key": "furniture",
        "name_uz": "Mebel",
        "template_config": {"has_stock": True},
    },
    {
        "key": "pets",
        "name_uz": "Uy hayvonlari",
        "template_config": {"has_stock": True},
    },
    {
        "key": "handmade",
        "name_uz": "Hunarmandchilik (Handmade)",
        "template_config": {"has_stock": True},
    },
    {
        "key": "digital",
        "name_uz": "Raqamli (kurs, fayl)",
        "template_config": {"has_digital_delivery": True, "has_stock": False},
    },
    {
        "key": "service",
        "name_uz": "Xizmat / bron",
        "template_config": {"has_booking_slots": True},
    },
    {
        "key": "generic",
        "name_uz": "Boshqa tovar",
        "template_config": {"has_stock": True},
    },
]


class Command(BaseCommand):
    help = "Kategoriya shablonlarini yaratadi/yangilaydi"

    def handle(self, *args, **options):
        for data in CATEGORIES:
            obj, created = Category.objects.update_or_create(
                key=data["key"],
                defaults={
                    "name_uz": data["name_uz"],
                    "template_config": data["template_config"],
                },
            )
            verb = "yaratildi" if created else "yangilandi"
            self.stdout.write(self.style.SUCCESS(f"  {obj.name_uz} — {verb}"))
        self.stdout.write(self.style.SUCCESS("Kategoriyalar tayyor."))
