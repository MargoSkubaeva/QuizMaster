from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.core.constants import (
    USER_NAME_MAX_LENGTH,
    USER_NAME_MIN_LENGTH,
    USER_PASSWORD_MAX_LENGTH,
    USER_PASSWORD_MIN_LENGTH,
)


class UserRegisterRequest(BaseModel):
    name: str = Field(
        min_length=USER_NAME_MIN_LENGTH,
        max_length=USER_NAME_MAX_LENGTH,
        description="Ім'я користувача",
        examples=["Andrii"],
    )
    email: EmailStr = Field(description="Email", examples=["andrii@example.com"])
    password: str = Field(
        min_length=USER_PASSWORD_MIN_LENGTH,
        max_length=USER_PASSWORD_MAX_LENGTH,
        description="Пароль (8–64 символи)",
        examples=["secret123"],
    )


class UserLoginRequest(BaseModel):
    email: EmailStr = Field(description="Email", examples=["andrii@example.com"])
    password: str = Field(
        min_length=USER_PASSWORD_MIN_LENGTH,
        max_length=USER_PASSWORD_MAX_LENGTH,
        description="Пароль",
        examples=["secret123"],
    )


class UserResponse(BaseModel):
    """Публічні дані користувача. password_hash сюди навмисно не входить."""

    model_config = ConfigDict(from_attributes=True)

    id: int = Field(description="Ідентифікатор користувача", examples=[1])
    name: str = Field(description="Ім'я", examples=["Andrii"])
    email: EmailStr = Field(description="Email", examples=["andrii@example.com"])
    avatar_url: str | None = Field(default=None, description="Посилання на аватар")
    created_at: datetime | None = Field(default=None, description="Дата реєстрації")


class MessageResponse(BaseModel):
    message: str = Field(examples=["Logged out"])


class ErrorResponse(BaseModel):
    """Формат помилок, який формують обробники в app/main.py."""

    message: str = Field(description="Текст помилки", examples=["Validation error"])
    errors: list[dict[str, Any]] | None = Field(
        default=None,
        description="Деталі по полях (лише для помилок валідації)",
    )


class ForgotPasswordRequest(BaseModel):
    email: EmailStr = Field(description="Email облікового запису", examples=["andrii@example.com"])


class ResetPasswordRequest(BaseModel):
    token: str = Field(min_length=1, description="Токен з посилання в листі")
    password: str = Field(
        min_length=USER_PASSWORD_MIN_LENGTH,
        max_length=USER_PASSWORD_MAX_LENGTH,
        description="Новий пароль (8–64 символи)",
        examples=["newsecret123"],
    )
