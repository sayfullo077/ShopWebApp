"""Ikki o'qli capabilities yadrosi.

`business_model` (qanday ishlaydi) + `category` (nima sotadi) birlashib
do'konning yoqilgan funksiyalar to'plamini (capabilities) hosil qiladi.
Sotuvchi har doim faqat o'ziga keraklisini ko'radi.
"""

from __future__ import annotations

# BusinessModel preset — "qanday ishlaydi"
_BUSINESS_MODEL_CAPS = {
    "offline": {"working_hours": True, "location": True, "physical_delivery": True},
    "channel": {"share_to_channel": True, "inline_buy": True},
    "blogger": {"share_to_channel": True, "creator_page": True, "referral": True},
}

# Category preset — "nima sotadi"
_CATEGORY_CAPS = {
    "flowers": {"physical_delivery": True, "delivery_slots": True},
    "food": {"modifiers": True, "working_hours": True, "physical_delivery": True},
    "clothing": {"variants": True, "stock": True},
    "digital": {"digital_delivery": True},
    "service": {"booking_slots": True},
    "generic": {"stock": True},
}

# Standart capability kalitlari (hammasi o'chiq holatda)
_ALL_CAPS = {
    "working_hours", "location", "physical_delivery", "delivery_slots",
    "digital_delivery", "booking_slots", "variants", "modifiers", "stock",
    "share_to_channel", "inline_buy", "creator_page", "referral",
}


def build_capabilities(business_model: str, category_key: str | None) -> dict[str, bool]:
    """business_model + category preset'larini birlashtirib capabilities qaytaradi."""
    caps = {key: False for key in _ALL_CAPS}
    caps.update(_BUSINESS_MODEL_CAPS.get(business_model, {}))
    if category_key:
        caps.update(_CATEGORY_CAPS.get(category_key, {}))
    return caps
