"""Token-auth — himoyalangan (sotuvchi) endpoint'lar uchun.

/api/auth/telegram token beradi (foydalanuvchi id'sini imzolaydi). Himoyalangan
so'rovlar `Authorization: Bearer <token>` sarlavhasi bilan keladi.
"""

from django.core.signing import BadSignature, TimestampSigner
from ninja.security import HttpBearer

from .models import User

signer = TimestampSigner()
TOKEN_MAX_AGE = 60 * 60 * 24 * 30  # 30 kun


def make_token(user_id: int) -> str:
    return signer.sign(str(user_id))


class TokenAuth(HttpBearer):
    def authenticate(self, request, token: str):
        try:
            user_id = signer.unsign(token, max_age=TOKEN_MAX_AGE)
        except BadSignature:
            return None
        user = User.objects.filter(id=user_id).first()
        if user is not None:
            request.user = user
        return user
