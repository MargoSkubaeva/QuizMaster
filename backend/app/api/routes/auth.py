from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import create_access_token
from app.db.session import get_db
from app.schemas.user import (
    MessageResponse,
    UserLoginRequest,
    UserRegisterRequest,
    UserResponse,
)
from app.services.auth_service import (
    EmailAlreadyExistsError,
    authenticate_user,
    register_user,
)

router = APIRouter(prefix="/api/auth", tags=["Auth"])


def set_auth_cookie(response: Response, user_id: int) -> None:
    """Кладе JWT у httpOnly cookie — JavaScript на клієнті не має до неї доступу."""
    response.set_cookie(
        key=settings.AUTH_COOKIE_NAME,
        value=create_access_token(user_id),
        max_age=settings.JWT_EXPIRE_MINUTES * 60,
        httponly=True,
        secure=settings.AUTH_COOKIE_SECURE,
        samesite=settings.AUTH_COOKIE_SAMESITE,
        path="/",
    )


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Реєстрація користувача",
    description=(
        "Публічна кінцева точка. Приймає ім'я, email і пароль, перевіряє "
        "унікальність email, створює користувача і одразу авторизує його "
        "(встановлює httpOnly cookie з токеном)."
    ),
    responses={409: {"description": "Користувач з таким email вже існує"}},
)
def register(
    data: UserRegisterRequest, response: Response, db: Session = Depends(get_db)
):
    try:
        user = register_user(db, data.name, data.email, data.password)
    except EmailAlreadyExistsError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="Email already in use"
        )
    set_auth_cookie(response, user.id)
    return user


@router.post(
    "/login",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Логін користувача",
    description=(
        "Публічна кінцева точка. Перевіряє email і пароль; у разі успіху "
        "встановлює httpOnly cookie з токеном і повертає дані користувача."
    ),
    responses={401: {"description": "Невірний email або пароль"}},
)
def login(data: UserLoginRequest, response: Response, db: Session = Depends(get_db)):
    user = authenticate_user(db, data.email, data.password)
    if user is None:
        # Однакове повідомлення для «нема email» і «невірний пароль» —
        # щоб не підказувати, які email зареєстровані
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    set_auth_cookie(response, user.id)
    return user


@router.post(
    "/logout",
    response_model=MessageResponse,
    status_code=status.HTTP_200_OK,
    summary="Логаут",
    description="Завершує сесію: видаляє cookie з токеном.",
)
def logout(response: Response):
    response.delete_cookie(
        key=settings.AUTH_COOKIE_NAME,
        httponly=True,
        secure=settings.AUTH_COOKIE_SECURE,
        samesite=settings.AUTH_COOKIE_SAMESITE,
        path="/",
    )
    return MessageResponse(message="Logged out")
