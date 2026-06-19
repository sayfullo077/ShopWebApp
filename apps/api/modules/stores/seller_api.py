"""Sotuvchi (admin) API — do'kon yaratish va mahsulot CRUD.

Hammasi TokenAuth bilan himoyalangan. Sotuvchi faqat O'Z do'koni va
mahsulotlari bilan ishlaydi (multi-tenant izolyatsiya).
"""

from typing import Optional

from django.conf import settings
from django.shortcuts import get_object_or_404
from django.utils.text import slugify
from ninja import Router, Schema

from modules.accounts.security import TokenAuth
from modules.catalog.models import Category, Product

from .models import Store

router = Router(tags=["seller"], auth=TokenAuth())

# Bepul tarif chegaralari (premium bu chegaralarni olib tashlaydi)
FREE_PRODUCT_LIMIT = 20
FREE_STORE_LIMIT = 1
FREE_CATEGORY_LIMIT = 5


# --- Schemas ---------------------------------------------------------------

class CategoryOut(Schema):
    key: str
    name_uz: str


class ProductAdminOut(Schema):
    id: int
    type: str
    name: str
    price: int
    compare_at_price: Optional[int]
    stock: Optional[int]
    is_active: bool
    is_pinned: bool
    custom_category_id: Optional[int]


class StoreAdminOut(Schema):
    id: int
    name: str
    slug: str
    business_model: str
    category: Optional[str]
    status: str
    capabilities: dict
    products: list[ProductAdminOut]

    @staticmethod
    def resolve_category(obj) -> Optional[str]:
        return obj.category.name_uz if obj.category_id else None

    @staticmethod
    def resolve_products(obj) -> list:
        return list(obj.products.all())


class MyStoreOut(Schema):
    has_store: bool
    store: Optional[StoreAdminOut]


class StoreCreateIn(Schema):
    name: str
    business_model: str
    category_key: str
    description: str = ""
    support_phone: str = ""
    referral: str = ""
    logo: str = ""  # data-URL yoki http havola (ixtiyoriy)


class ProductIn(Schema):
    name: str
    price: int  # minor units (tiyin)
    compare_at_price: Optional[int] = None
    stock: Optional[int] = None
    type: str = "physical"
    is_pinned: bool = False
    custom_category_id: Optional[int] = None


# --- Helpers ---------------------------------------------------------------

def _my_store(request) -> Store:
    return get_object_or_404(Store, owner=request.user)


def _unique_slug(name: str) -> str:
    base = slugify(name) or "store"
    slug, i = base, 1
    while Store.objects.filter(slug=slug).exists():
        i += 1
        slug = f"{base}-{i}"
    return slug


# --- Endpoints -------------------------------------------------------------

@router.get("/categories", response=list[CategoryOut], auth=None)
def list_categories(request):
    return list(Category.objects.all())


@router.get("/store", response=MyStoreOut)
def my_store(request):
    store = Store.objects.filter(owner=request.user).prefetch_related("products").first()
    return {"has_store": store is not None, "store": store}


@router.get("/stores", response=list[StoreAdminOut])
def my_stores(request):
    return list(
        Store.objects.filter(owner=request.user).prefetch_related("products")
    )


@router.post("/store", response={201: StoreAdminOut, 400: dict})
def create_store(request, payload: StoreCreateIn):
    if Store.objects.filter(owner=request.user).exists():
        return 400, {"detail": "Sizda allaqachon do'kon bor"}
    if payload.business_model not in Store.BusinessModel.values:
        return 400, {"detail": "Noto'g'ri biznes modeli"}
    category = Category.objects.filter(key=payload.category_key).first()

    logo = payload.logo.strip()
    is_url = logo.startswith("http")
    # Qo'shimcha (ixtiyoriy) maydonlar — migratsiyasiz `settings` JSON ichida.
    extra = {
        k: v
        for k, v in {
            "support_phone": payload.support_phone.strip(),
            "referral": payload.referral.strip(),
            "logo": "" if is_url else logo,  # data-URL bo'lsa shu yerda saqlanadi
        }.items()
        if v
    }

    store = Store.objects.create(
        owner=request.user,
        name=payload.name,
        slug=_unique_slug(payload.name),
        business_model=payload.business_model,
        category=category,
        description=payload.description,
        logo_url=logo if is_url else "",
        settings=extra,
        status=Store.Status.ACTIVE,  # MVP: darhol faol (moderatsiya keyin)
    )
    return 201, store


@router.post("/products", response={201: ProductAdminOut, 403: dict, 404: dict})
def create_product(request, payload: ProductIn):
    store = _my_store(request)
    if not request.user.is_premium and store.products.count() >= FREE_PRODUCT_LIMIT:
        return 403, {
            "detail": f"Bepul tarifda {FREE_PRODUCT_LIMIT} ta mahsulot. "
            "Ko'proq uchun Premium oling.",
            "limit_reached": True,
        }
    product = Product.objects.create(
        store=store,
        name=payload.name,
        price=payload.price,
        compare_at_price=payload.compare_at_price,
        stock=payload.stock,
        type=payload.type,
        is_pinned=payload.is_pinned,
        custom_category_id=payload.custom_category_id,
    )
    return 201, product


@router.patch("/products/{product_id}", response={200: ProductAdminOut, 404: dict})
def update_product(request, product_id: int, payload: ProductIn):
    product = get_object_or_404(Product, id=product_id, store__owner=request.user)
    product.name = payload.name
    product.price = payload.price
    product.compare_at_price = payload.compare_at_price
    product.stock = payload.stock
    product.type = payload.type
    product.is_pinned = payload.is_pinned
    if payload.custom_category_id is not None:
        product.custom_category_id = payload.custom_category_id
    product.save()
    return 200, product


@router.delete("/products/{product_id}", response={204: None, 404: dict})
def delete_product(request, product_id: int):
    product = get_object_or_404(Product, id=product_id, store__owner=request.user)
    product.delete()
    return 204, None


# --- Do'kon sozlamalari (Hub) ----------------------------------------------

class StoreUpdateIn(Schema):
    name: Optional[str] = None
    description: Optional[str] = None
    delivery_fee: Optional[int] = None  # tiyin


@router.patch("/store", response={200: StoreAdminOut, 404: dict})
def update_store(request, payload: StoreUpdateIn):
    store = _my_store(request)
    if payload.name is not None:
        store.name = payload.name
    if payload.description is not None:
        store.description = payload.description
    if payload.delivery_fee is not None:
        store.settings["delivery_fee"] = payload.delivery_fee
    store.save()
    return 200, store


@router.get("/store/categories", response=list[CategoryOut])
def store_categories(request):
    store = _my_store(request)
    return list(store.categories.all())


class CategoryAddIn(Schema):
    category_key: str


@router.post("/store/categories", response={201: CategoryOut, 400: dict, 403: dict})
def add_store_category(request, payload: CategoryAddIn):
    store = _my_store(request)
    category = get_object_or_404(Category, key=payload.category_key)

    if store.categories.filter(key=payload.category_key).exists():
        return 400, {"detail": "Bu kategoriya allaqachon qo'shilgan"}

    if not request.user.is_premium and store.categories.count() >= FREE_CATEGORY_LIMIT:
        return 403, {
            "detail": f"Bepul tarifda {FREE_CATEGORY_LIMIT} ta kategoriya. "
            "Ko'proq uchun Premium oling.",
            "limit_reached": True,
        }

    store.categories.add(category)
    return 201, category


@router.delete("/store/categories/{category_key}", response={204: None, 404: dict})
def remove_store_category(request, category_key: str):
    store = _my_store(request)
    category = get_object_or_404(Category, key=category_key)
    store.categories.remove(category)
    return 204, None


# --- Profil va chegaralar (Info / Premium) ---------------------------------

class MeOut(Schema):
    name: str
    telegram_id: Optional[int]
    is_premium: bool
    store_count: int
    store_limit: int
    product_count: int
    product_limit: int
    category_limit: int


@router.get("/me", response=MeOut)
def me(request):
    user = request.user
    store = Store.objects.filter(owner=user).first()
    product_count = store.products.count() if store else 0
    return {
        "name": user.get_full_name() or user.username,
        "telegram_id": user.telegram_id,
        "is_premium": user.is_premium,
        "store_count": Store.objects.filter(owner=user).count(),
        "store_limit": 0 if user.is_premium else FREE_STORE_LIMIT,
        "product_count": product_count,
        "product_limit": 0 if user.is_premium else FREE_PRODUCT_LIMIT,
        "category_limit": 0 if user.is_premium else FREE_CATEGORY_LIMIT,
    }


@router.post("/premium/toggle", response={200: dict, 404: dict})
def premium_toggle(request):
    """DEV-ONLY: premium holatini almashtirish (sinash uchun)."""
    if not settings.DEBUG:
        return 404, {"detail": "Topilmadi"}
    user = request.user
    user.is_premium = not user.is_premium
    user.save(update_fields=["is_premium"])
    return 200, {"is_premium": user.is_premium}


# --- Custom Kategoriyalar (mahsulot kategoriyalari) ---

class CustomCategoryOut(Schema):
    id: int
    name: str


@router.get("/store/custom-categories", response=list[CustomCategoryOut])
def store_custom_categories(request):
    store = _my_store(request)
    return list(store.custom_categories.all())


class CustomCategoryCreateIn(Schema):
    name: str


@router.post("/store/custom-categories", response={201: CustomCategoryOut, 400: dict, 403: dict})
def create_custom_category(request, payload: CustomCategoryCreateIn):
    store = _my_store(request)
    
    if not payload.name.strip():
        return 400, {"detail": "Kategoriya nomi bo'sh bo'lmasa"}
    
    if store.custom_categories.filter(name__iexact=payload.name.strip()).exists():
        return 400, {"detail": "Bu kategoriya allaqachon mavjud"}
    
    if not request.user.is_premium and store.custom_categories.count() >= FREE_CATEGORY_LIMIT:
        return 403, {
            "detail": f"Bepul tarifda {FREE_CATEGORY_LIMIT} ta kategoriya. Ko'proq uchun Premium oling.",
            "limit_reached": True,
        }
    
    cat = store.custom_categories.create(name=payload.name.strip())
    return 201, cat


@router.patch("/store/custom-categories/{category_id}", response={200: CustomCategoryOut, 404: dict})
def update_custom_category(request, category_id: int, payload: CustomCategoryCreateIn):
    from modules.catalog.models import CustomCategory
    cat = get_object_or_404(CustomCategory, id=category_id, store__owner=request.user)
    
    if not payload.name.strip():
        return 400, {"detail": "Kategoriya nomi bo'sh bo'lmasa"}
    
    if cat.store.custom_categories.filter(name__iexact=payload.name.strip()).exclude(id=cat.id).exists():
        return 400, {"detail": "Bu kategoriya allaqachon mavjud"}
    
    cat.name = payload.name.strip()
    cat.save()
    return 200, cat


@router.delete("/store/custom-categories/{category_id}", response={204: None, 404: dict})
def delete_custom_category(request, category_id: int):
    from modules.catalog.models import CustomCategory
    cat = get_object_or_404(CustomCategory, id=category_id, store__owner=request.user)
    cat.delete()
    return 204, None
