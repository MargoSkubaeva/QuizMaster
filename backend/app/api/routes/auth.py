from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    HTTPException,
    Response,
    status,
)
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import create_access_token, create_password_reset_token
from app.db.session import get_db
from app.schemas.user import (
    ErrorResponse,
    ForgotPasswordRequest,
    MessageResponse,
    ResetPasswordRequest,
    UserLoginRequest,
    UserRegisterRequest,
    UserResponse,
)
from app.services.auth_service import (
    EmailAlreadyExistsError,
    authenticate_user,
    get_user_by_email,
    register_user,
    reset_password,
)
from app.services.email_service import send_password_reset_email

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


@router.post(
    "/password/forgot",
    response_model=MessageResponse,
    status_code=status.HTTP_200_OK,
    summary="Запит на відновлення пароля",
    description=(
        "Публічна кінцева точка. Приймає email і, якщо такий користувач існує, "
        "надсилає лист із посиланням на сторінку введення нового пароля "
        "(у параметрі `token`). Відповідь однакова незалежно від того, "
        "чи існує email."
    ),
    responses={400: {"model": ErrorResponse, "description": "Некоректний формат email"}},
)
def forgot_password(
    data: ForgotPasswordRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    user = get_user_by_email(db, data.email)
    if user is not None:
        token = create_password_reset_token(user.id, user.password_hash)
        # Лист шлемо у фоні: відповідь не чекає на SMTP-сервер
        background_tasks.add_task(send_password_reset_email, user.email, user.name, token)
    return MessageResponse(
        message="If this email is registered, a password reset link has been sent"
    )


@router.post(
    "/password/reset",
    response_model=MessageResponse,
    status_code=status.HTTP_200_OK,
    summary="Встановлення нового пароля",
    description=(
        "Публічна кінцева точка. Приймає токен з листа і новий пароль. "
        "Посилання одноразове і має обмежений час дії."
    ),
    responses={
        400: {
            "model": ErrorResponse,
            "description": (
                "Токен невалідний, прострочений або вже використаний "
                "(`Invalid or expired reset token`), або новий пароль "
                "не проходить валідацію (`Validation error`)"
            ),
        }
    },
)
def reset_password_endpoint(data: ResetPasswordRequest, db: Session = Depends(get_db)):
    user = reset_password(db, data.token, data.password)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token",
        )
    return MessageResponse(message="Password has been reset")
