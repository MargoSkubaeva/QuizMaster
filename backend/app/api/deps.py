"""Залежності FastAPI. `get_current_user` — це «прошарок авторизації» з ТЗ."""

from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import decode_access_token
from app.db.session import get_db
from app.models.user import User
from app.services.auth_service import get_user_by_id


def get_current_user(request: Request, db: Session = Depends(get_db)) -> User:
    """Читає JWT з httpOnly cookie (НЕ з Authorization header) і повертає користувача.

    Додайте `current_user: User = Depends(get_current_user)` до будь-якого
    ендпоінта — і він стане приватним (без валідного токена → 401).
    """
    token = request.cookies.get(settings.AUTH_COOKIE_NAME)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated"
        )

    user_id = decode_access_token(token)
    user = get_user_by_id(db, user_id) if user_id is not None else None
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )
    return user
