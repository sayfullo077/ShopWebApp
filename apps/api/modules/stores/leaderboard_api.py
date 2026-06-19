"""Reyting (leaderboard) — do'konlar savdo hajmi bo'yicha tartiblanadi.

Major uslubidagi bosh ekran uchun. Geymifikatsiya: sotuvchilar yuqoriga
chiqish uchun ko'proq sotishga intiladi.
"""

from datetime import timedelta
from typing import Optional

from django.db.models import Q, Sum
from django.db.models.functions import Coalesce
from django.utils import timezone
from ninja import Router, Schema

from modules.accounts.models import User
from modules.accounts.security import TOKEN_MAX_AGE, signer

from .models import Store

router = Router(tags=["leaderboard"])


def _user_from_request(request) -> Optional[User]:
    """Token bo'lsa foydalanuvchini qaytaradi (ixtiyoriy auth)."""
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        return None
    try:
        uid = signer.unsign(auth[7:], max_age=TOKEN_MAX_AGE)
    except Exception:
        return None
    return User.objects.filter(id=uid).first()


def _period_start(period: str):
    now = timezone.now()
    if period == "week":
        return now - timedelta(days=7)
    if period == "month":
        return now - timedelta(days=30)
    return None  # all


class LbRow(Schema):
    rank: int
    name: str
    owner: str
    slug: str
    sales: int
    is_me: bool


class MeOut(Schema):
    rank: Optional[int]
    sales: int
    stores_count: int


class LeaderboardOut(Schema):
    period: str
    top: list[LbRow]
    me: Optional[MeOut]


@router.get("", response=LeaderboardOut)
def leaderboard(request, period: str = "all"):
    since = _period_start(period)
    sales_filter = Q(orders__created_at__gte=since) if since else Q()

    stores = (
        Store.objects.filter(status=Store.Status.ACTIVE)
        .select_related("owner")
        .annotate(sales=Coalesce(Sum("orders__total", filter=sales_filter), 0))
        .order_by("-sales", "name")
    )

    me = _user_from_request(request)
    ranked: list[dict] = []
    my_rows: list[dict] = []

    for i, s in enumerate(stores, start=1):
        sales = s.sales or 0
        is_me = bool(me and s.owner_id == me.id)
        row = {
            "rank": i,
            "name": s.name,
            "owner": s.owner.get_full_name() or s.owner.username,
            "slug": s.slug,
            "sales": sales,
            "is_me": is_me,
        }
        ranked.append(row)
        if is_me:
            my_rows.append(row)

    me_out = None
    if me:
        me_out = {
            "rank": min((r["rank"] for r in my_rows), default=None),
            "sales": sum(r["sales"] for r in my_rows),
            "stores_count": len(my_rows),
        }

    return {"period": period, "top": ranked[:20], "me": me_out}
