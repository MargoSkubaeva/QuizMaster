import pytest

from app.core.config import settings

USER = {"name": "Olena", "email": "olena@example.com", "password": "secret123"}


@pytest.fixture(autouse=True)
def jwt_secret(monkeypatch):
    monkeypatch.setattr(settings, "JWT_SECRET", "test-secret")


def register(client, **overrides):
    return client.post("/api/auth/register", json={**USER, **overrides})


def test_register_creates_user_and_sets_httponly_cookie(client):
    response = register(client)
    assert response.status_code == 201
    body = response.json()
    assert body["name"] == "Olena"
    assert body["email"] == "olena@example.com"
    assert "password" not in body and "password_hash" not in body
    cookie_header = response.headers["set-cookie"]
    assert settings.AUTH_COOKIE_NAME in cookie_header
    assert "HttpOnly" in cookie_header


def test_register_duplicate_email_case_insensitive(client):
    register(client)
    response = register(client, email="OLENA@example.com")
    assert response.status_code == 409
    assert response.json() == {"message": "Email already in use"}


@pytest.mark.parametrize(
    "overrides",
    [{"name": ""}, {"name": "x" * 33}, {"email": "not-an-email"},
     {"password": "short"}, {"password": "x" * 65}],
)
def test_register_validation(client, overrides):
    assert register(client, **overrides).status_code == 400


def test_login_success_and_current_user(client):
    register(client)
    client.cookies.clear()
    assert client.get("/api/users/current").status_code == 401

    response = client.post(
        "/api/auth/login", json={"email": USER["email"], "password": USER["password"]}
    )
    assert response.status_code == 200
    current = client.get("/api/users/current")
    assert current.status_code == 200
    assert current.json()["email"] == USER["email"]


@pytest.mark.parametrize(
    "email,password",
    [("olena@example.com", "wrongpass1"), ("nobody@example.com", "secret123")],
)
def test_login_invalid_credentials(client, email, password):
    register(client)
    response = client.post("/api/auth/login", json={"email": email, "password": password})
    assert response.status_code == 401
    assert response.json() == {"message": "Invalid email or password"}


def test_logout_clears_session(client):
    register(client)
    assert client.get("/api/users/current").status_code == 200
    assert client.post("/api/auth/logout").status_code == 200
    assert client.get("/api/users/current").status_code == 401


def test_invalid_token_rejected(client):
    client.cookies.set(settings.AUTH_COOKIE_NAME, "garbage")
    response = client.get("/api/users/current")
    assert response.status_code == 401
    assert response.json() == {"message": "Invalid or expired token"}


def test_authorization_header_is_ignored(client):
    token = register(client).cookies[settings.AUTH_COOKIE_NAME]
    client.cookies.clear()
    response = client.get(
        "/api/users/current", headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 401
