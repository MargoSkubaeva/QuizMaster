"""Бізнес-логіка автентифікації: робота з БД, без знання про HTTP/cookie."""

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import (
    decode_password_reset_token,
    hash_password,
    password_fingerprint_matches,
    verify_password,
)
from app.models.user import User


class EmailAlreadyExistsError(Exception):
    pass


def normalize_email(email: str) -> str:
    """Email порівнюємо без урахування регістру: User@Mail.com == user@mail.com."""
    return email.strip().lower()


def get_user_by_email(db: Session, email: str) -> User | None:
    return db.scalar(select(User).where(User.email == normalize_email(email)))


def get_user_by_id(db: Session, user_id: int) -> User | None:
    return db.get(User, user_id)


def register_user(db: Session, name: str, email: str, password: str) -> User:
    email = normalize_email(email)
    if get_user_by_email(db, email) is not None:
        raise EmailAlreadyExistsError

    user = User(name=name.strip(), email=email, password_hash=hash_password(password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        # Захист від гонки: два одночасні запити з тим самим email
        db.rollback()
        raise EmailAlreadyExistsError
    db.refresh(user)
    return user


def authenticate_user(db: Session, email: str, password: str) -> User | None:
    """Повертає користувача, якщо email і пароль правильні, інакше None."""
    user = get_user_by_email(db, email)
    if user is None or not verify_password(password, user.password_hash):
        return None
    return user


def reset_password(db: Session, token: str, new_password: str) -> User | None:
    """Встановлює новий пароль за токеном з листа. None — токен невалідний."""
    decoded = decode_password_reset_token(token)
    if decoded is None:
        return None
    user_id, fingerprint = decoded
    user = get_user_by_id(db, user_id)
    # Якщо пароль уже змінювали після видачі токена — посилання вважається використаним
    if user is None or not password_fingerprint_matches(user.password_hash, fingerprint):
        return None

    user.password_hash = hash_password(new_password)
    db.commit()
    return user
