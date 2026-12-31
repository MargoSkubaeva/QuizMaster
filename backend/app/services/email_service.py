"""Відправлення листів через SMTP (стандартна бібліотека smtplib)."""

import logging
import smtplib
from email.message import EmailMessage

from app.core.config import settings

logger = logging.getLogger("uvicorn.error")


def send_email(to: str, subject: str, text: str) -> None:
    # Режим розробки: SMTP не налаштований — просто показуємо лист у консолі сервера
    if not settings.SMTP_HOST:
        logger.warning("SMTP не налаштований. Лист для %s:\n%s\n%s", to, subject, text)
        return

    message = EmailMessage()
    message["From"] = settings.SMTP_FROM
    message["To"] = to
    message["Subject"] = subject
    message.set_content(text)

    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as smtp:
            if settings.SMTP_USE_TLS:
                smtp.starttls()  # шифруємо з'єднання
            if settings.SMTP_USER:
                smtp.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            smtp.send_message(message)
    except (smtplib.SMTPException, OSError):
        # Лист відправляється у фоні, тому помилку лише логуємо — клієнт її не побачить
        logger.exception("Не вдалося відправити лист на %s", to)


def send_password_reset_email(to: str, name: str, token: str) -> None:
    link = f"{settings.FRONTEND_URL.rstrip('/')}{settings.PASSWORD_RESET_PATH}?token={token}"
    text = (
        f"Вітаємо, {name}!\n\n"
        "Ви (або хтось інший) запросили відновлення пароля в Quiz Master.\n"
        f"Щоб встановити новий пароль, перейдіть за посиланням:\n{link}\n\n"
        f"Посилання дійсне {settings.PASSWORD_RESET_EXPIRE_MINUTES} хв і працює один раз.\n"
        "Якщо ви не робили цього запиту — просто проігноруйте лист."
    )
    send_email(to, "Quiz Master — відновлення пароля", text)
