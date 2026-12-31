"""Низькорівневі функції безпеки: хешування паролів і робота з JWT."""

import hashlib
from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerifyMismatchError

from app.core.config import settings

_password_hasher = PasswordHasher()


def hash_password(password: str) -> str:
    """Повертає argon2-хеш пароля (сіль генерується автоматично)."""
    return _password_hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    """Перевіряє, чи відповідає пароль збереженому хешу."""
    try:
        return _password_hasher.verify(password_hash, password)
    except (VerifyMismatchError, InvalidHashError):
        return False


def create_access_token(user_id: int) -> str:
    """Створює підписаний JWT з id користувача (`sub`) і часом життя (`exp`)."""
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "iat": now,
        "exp": now + timedelta(minutes=settings.JWT_EXPIRE_MINUTES),
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


def decode_access_token(token: str) -> int | None:
    """Повертає id користувача з токена або None, якщо токен невалідний/прострочений."""
    try:
        payload = jwt.decode(
            token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM]
        )
        # Токен скидання пароля не можна використати як токен входу
        if payload.get("type") == PASSWORD_RESET_TOKEN_TYPE:
            return None
        return int(payload["sub"])
    except (jwt.PyJWTError, KeyError, ValueError):
        return None


PASSWORD_RESET_TOKEN_TYPE = "password_reset"


def _password_fingerprint(password_hash: str) -> str:
    """Короткий відбиток поточного хешу пароля.

    Він кладеться в токен скидання. Щойно пароль змінено, хеш стає іншим —
    і всі раніше видані посилання автоматично перестають працювати
    (посилання одноразове без окремої таблиці в БД).
    """
    return hashlib.sha256(password_hash.encode()).hexdigest()[:16]


def create_password_reset_token(user_id: int, password_hash: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "type": PASSWORD_RESET_TOKEN_TYPE,
        "pwd": _password_fingerprint(password_hash),
        "iat": now,
        "exp": now + timedelta(minutes=settings.PASSWORD_RESET_EXPIRE_MINUTES),
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


def decode_password_reset_token(token: str) -> tuple[int, str] | None:
    """Повертає (id користувача, відбиток пароля) або None, якщо токен невалідний."""
    try:
        payload = jwt.decode(
            token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM]
        )
        if payload.get("type") != PASSWORD_RESET_TOKEN_TYPE:
            return None
        return int(payload["sub"]), str(payload["pwd"])
    except (jwt.PyJWTError, KeyError, ValueError):
        return None


def password_fingerprint_matches(password_hash: str, fingerprint: str) -> bool:
    return _password_fingerprint(password_hash) == fingerprint
