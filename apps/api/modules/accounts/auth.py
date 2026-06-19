"""Telegram initData tekshiruvi (HMAC-SHA256).

Telegram Mini App ochilganda imzolangan `initData` beradi. Biz uni bot
tokeni bilan tekshiramiz — soxta ma'lumot o'tmaydi. Spetsifikatsiya:
https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
"""

from __future__ import annotations

import hashlib
import hmac
import json
from urllib.parse import parse_qsl


def validate_init_data(init_data: str, bot_token: str) -> dict | None:
    """init_data to'g'ri imzolangan bo'lsa — ma'lumotni qaytaradi, aks holda None."""
    if not init_data or not bot_token:
        return None
    try:
        parsed = dict(parse_qsl(init_data, strict_parsing=True))
    except ValueError:
        return None

    received_hash = parsed.pop("hash", None)
    if not received_hash:
        return None

    data_check_string = "\n".join(f"{k}={parsed[k]}" for k in sorted(parsed))
    secret_key = hmac.new(b"WebAppData", bot_token.encode(), hashlib.sha256).digest()
    computed = hmac.new(
        secret_key, data_check_string.encode(), hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(computed, received_hash):
        return None

    # `user` — JSON satr; qulaylik uchun parse qilamiz.
    if "user" in parsed:
        try:
            parsed["user"] = json.loads(parsed["user"])
        except (ValueError, TypeError):
            return None
    return parsed
