"""Storefront — ochiq (public) o'qish API'si. Frontend shu yerdan ma'lumot oladi."""

from typing import Optional

from ninja import Router, Schema

from modules.catalog.models import Product

from .models import Store

router = Router(tags=["storefront"])


class ProductOut(Schema):
    id: int
    type: str
    name: str
    description: str
    price: int
    compare_at_price: Optional[int]
    images: list
    stock: Optional[int]
    is_pinned: bool


class StoreOut(Schema):
    name: str
    slug: str
    business_model: str
    category: Optional[str]
    logo_url: str
    description: str
    currency: str
    capabilities: dict
    delivery_fee: int
    products: list[ProductOut]

    @staticmethod
    def resolve_category(obj) -> Optional[str]:
        return obj.category.name_uz if obj.category_id else None

    @staticmethod
    def resolve_delivery_fee(obj) -> int:
        return int(obj.settings.get("delivery_fee", 0))

    @staticmethod
    def resolve_products(obj) -> list:
        return list(obj.products.filter(is_active=True))


@router.get("/{slug}", response={200: StoreOut, 404: dict})
def store_detail(request, slug: str):
    """Do'kon sahifasi: do'kon + faol mahsulotlar."""
    try:
        store = Store.objects.select_related("category").get(
            slug=slug, status=Store.Status.ACTIVE
        )
    except Store.DoesNotExist:
        return 404, {"detail": "Do'kon topilmadi yoki hali faol emas"}
    return store
