"""Buyurtma yaratish API'si.

Jami summa HAR DOIM serverda hisoblanadi (mijoz yuborgan narxga ishonilmaydi).
Mahsulot nomi/narxi OrderItem'ga nusxalanadi (snapshot).
"""

from django.db import transaction
from ninja import Router, Schema

from modules.stores.models import Store

from .models import Order, OrderItem

router = Router(tags=["orders"])


class OrderItemIn(Schema):
    product_id: int
    qty: int


class OrderIn(Schema):
    items: list[OrderItemIn]
    fulfillment: str = "delivery"
    customer_name: str = ""
    customer_phone: str = ""
    address: str = ""
    note: str = ""


class OrderOut(Schema):
    id: int
    status: str
    total: int
    payment_status: str


@router.post("/{slug}/orders", response={201: OrderOut, 400: dict, 404: dict})
def create_order(request, slug: str, payload: OrderIn):
    try:
        store = Store.objects.get(slug=slug, status=Store.Status.ACTIVE)
    except Store.DoesNotExist:
        return 404, {"detail": "Do'kon topilmadi"}

    if not payload.items:
        return 400, {"detail": "Savat bo'sh"}

    wanted_ids = [i.product_id for i in payload.items]
    products = {
        p.id: p
        for p in store.products.filter(is_active=True, id__in=wanted_ids)
    }
    missing = set(wanted_ids) - set(products)
    if missing:
        return 400, {"detail": f"Mahsulot mavjud emas: {sorted(missing)}"}

    fulfillment = payload.fulfillment
    if fulfillment not in Order.Fulfillment.values:
        fulfillment = Order.Fulfillment.DELIVERY

    # Yetkazib berish haqi do'kon sozlamasidan (faqat "delivery" uchun).
    delivery_fee = 0
    if fulfillment == Order.Fulfillment.DELIVERY:
        delivery_fee = int(store.settings.get("delivery_fee", 0))

    with transaction.atomic():
        order = Order.objects.create(
            store=store,
            fulfillment=fulfillment,
            note=payload.note,
            delivery_fee=delivery_fee,
            delivery_address={
                "address": payload.address,
                "name": payload.customer_name,
                "phone": payload.customer_phone,
            },
        )
        products_total = 0
        for item in payload.items:
            product = products[item.product_id]
            qty = max(1, item.qty)
            OrderItem.objects.create(
                order=order,
                product=product,
                name_snapshot=product.name,
                price_snapshot=product.price,
                qty=qty,
            )
            products_total += product.price * qty
        order.total = products_total + delivery_fee
        order.save(update_fields=["total"])

    # TODO: bot orqali sotuvchiga bildirishnoma (aiogram + Celery)
    return 201, order
