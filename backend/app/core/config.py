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

    # --- Відновлення пароля ---
    # Скільки хвилин діє посилання з листа
    PASSWORD_RESET_EXPIRE_MINUTES: int = 30
    # Шлях сторінки фронтенду з формою нового пароля (до нього додається ?token=...)
    PASSWORD_RESET_PATH: str = "/reset-password"

    # --- Пошта (SMTP) ---
    # Якщо SMTP_HOST порожній — лист не відправляється, а друкується в консоль (зручно локально)
    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM: str = "Quiz Master <no-reply@quizmaster.local>"
    SMTP_USE_TLS: bool = True

    # env_ignore_empty: порожнє значення в .env (напр. "SMTP_PORT=") означає
    # «взяти значення за замовчуванням», а не помилку перетворення "" на число
    model_config = SettingsConfigDict(
        env_file=".env", extra="ignore", env_ignore_empty=True
    )


settings = Settings()
