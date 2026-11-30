from datetime import datetime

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
