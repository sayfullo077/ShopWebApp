"""
AddStore API — Django Ninja.

Bu — barcha modullar API'larini birlashtiruvchi asosiy nuqta.
Har bir modul o'z routerini shu yerga ulaydi (keyingi bosqichlarda).
"""

from ninja import NinjaAPI, Schema

from modules.accounts.api import router as auth_router
from modules.orders.api import router as orders_router
from modules.stores.api import router as stores_router
from modules.stores.leaderboard_api import router as leaderboard_router
from modules.stores.seller_api import router as seller_router

api = NinjaAPI(
    title="AddStore API",
    version="0.1.0",
    description="Telegram savdo platformasi API",
)


class HealthOut(Schema):
    status: str
    service: str


@api.get("/health", response=HealthOut, tags=["system"])
def health(request) -> HealthOut:
    """Tizim ishlayotganini tekshirish uchun."""
    return HealthOut(status="ok", service="addstore-api")


api.add_router("/auth", auth_router)
api.add_router("/seller", seller_router)
api.add_router("/leaderboard", leaderboard_router)
api.add_router("/stores", stores_router)
api.add_router("/stores", orders_router)
