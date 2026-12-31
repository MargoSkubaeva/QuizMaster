from urllib.parse import parse_qs, urlparse

import pytest

from app.api.routes import auth as auth_routes
from app.core.config import settings
from app.core.security import create_access_token

USER = {"name": "Andrii", "email": "andrii@example.com", "password": "secret123"}


@pytest.fixture(autouse=True)
def jwt_secret(monkeypatch):
    monkeypatch.setattr(settings, "JWT_SECRET", "test-secret")


@pytest.fixture
def sent_emails(monkeypatch):
    """Замість реальної відправки збирає листи у список."""
    sent = []
    monkeypatch.setattr(
        auth_routes,
        "send_password_reset_email",
        lambda to, name, token: sent.append({"to": to, "name": name, "token": token}),
    )
    return sent


def forgot(client, email=USER["email"]):
    return client.post("/api/auth/password/forgot", json={"email": email})


def reset(client, token, password="newsecret123"):
    return client.post(
        "/api/auth/password/reset", json={"token": token, "password": password}
    )


def login(client, password):
    return client.post(
        "/api/auth/login", json={"email": USER["email"], "password": password}
    )


def test_full_reset_flow(client, sent_emails):
    client.post("/api/auth/register", json=USER)
    assert forgot(client, "ANDRII@example.com").status_code == 200
    assert len(sent_emails) == 1
    assert sent_emails[0]["to"] == USER["email"]

    assert reset(client, sent_emails[0]["token"]).status_code == 200
    assert login(client, USER["password"]).status_code == 401
    assert login(client, "newsecret123").status_code == 200


def test_unknown_email_same_response_no_email(client, sent_emails):
    response = forgot(client, "nobody@example.com")
    assert response.status_code == 200
    assert sent_emails == []


def test_token_is_single_use(client, sent_emails):
    client.post("/api/auth/register", json=USER)
    forgot(client)
    token = sent_emails[0]["token"]
    assert reset(client, token).status_code == 200
    response = reset(client, token, "anothersecret1")
    assert response.status_code == 400
    assert response.json() == {"message": "Invalid or expired reset token"}


def test_expired_token_rejected(client, sent_emails, monkeypatch):
    client.post("/api/auth/register", json=USER)
    monkeypatch.setattr(settings, "PASSWORD_RESET_EXPIRE_MINUTES", -1)
    forgot(client)
    assert reset(client, sent_emails[0]["token"]).status_code == 400


def test_access_token_cannot_reset_password(client):
    user_id = client.post("/api/auth/register", json=USER).json()["id"]
    assert reset(client, create_access_token(user_id)).status_code == 400


def test_reset_token_cannot_be_used_as_login_cookie(client, sent_emails):
    client.post("/api/auth/register", json=USER)
    forgot(client)
    client.cookies.clear()
    client.cookies.set(settings.AUTH_COOKIE_NAME, sent_emails[0]["token"])
    assert client.get("/api/users/current").status_code == 401


def test_reset_validates_password_length(client):
    assert reset(client, "whatever", "short").status_code == 400
    assert reset(client, "garbage").status_code == 400


def test_email_contains_frontend_link(monkeypatch):
    from app.services import email_service

    captured = {}
    monkeypatch.setattr(
        email_service, "send_email",
        lambda to, subject, text: captured.update(to=to, text=text),
    )
    email_service.send_password_reset_email("a@b.com", "Andrii", "TOKEN123")
    link = next(w for w in captured["text"].split() if w.startswith("http"))
    parsed = urlparse(link)
    assert link.startswith(settings.FRONTEND_URL.rstrip("/") + settings.PASSWORD_RESET_PATH)
    assert parse_qs(parsed.query)["token"] == ["TOKEN123"]


def test_send_email_without_smtp_only_logs(monkeypatch, caplog):
    from app.services import email_service

    monkeypatch.setattr(settings, "SMTP_HOST", "")
    email_service.send_email("a@b.com", "Subj", "Body")  # не має падати


def test_empty_env_values_fall_back_to_defaults(monkeypatch):
    """Скопійований .env.example з порожніми значеннями не має ламати запуск."""
    from app.core.config import Settings

    for name in ("SMTP_PORT", "SMTP_USE_TLS", "PASSWORD_RESET_EXPIRE_MINUTES"):
        monkeypatch.setenv(name, "")
    loaded = Settings(_env_file=None)
    assert loaded.SMTP_PORT == 587
    assert loaded.SMTP_USE_TLS is True
    assert loaded.PASSWORD_RESET_EXPIRE_MINUTES == 30


def test_openapi_documents_reset_errors(client):
    schema = client.get("/api/openapi.json").json()
    for path in ("/api/auth/password/forgot", "/api/auth/password/reset"):
        error = schema["paths"][path]["post"]["responses"]["400"]
        ref = error["content"]["application/json"]["schema"]["$ref"]
        assert ref.endswith("/ErrorResponse")
