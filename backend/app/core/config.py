from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "Quiz Master API"
    DEBUG: bool = False
    FRONTEND_URL: str = "http://localhost:5173"
    DATABASE_URL: str = ""
    JWT_SECRET: str = ""
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 60
    # Налаштування cookie, у якій зберігається JWT-токен
    AUTH_COOKIE_NAME: str = "access_token"
    # True — cookie передається лише по HTTPS (вмикати на продакшні)
    AUTH_COOKIE_SECURE: bool = False
    # "lax" для локальної розробки; "none" (+ SECURE=True), якщо фронт і бек на різних доменах
    AUTH_COOKIE_SAMESITE: str = "lax"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
