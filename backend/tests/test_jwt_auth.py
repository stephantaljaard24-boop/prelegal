from datetime import datetime, timedelta, timezone

import jwt
import pytest
from fastapi.testclient import TestClient

import app.db as db_module
from app.auth import JWT_ALGORITHM, get_jwt_secret
from app.main import app


def test_signup_sets_jwt_cookie_and_decodes_with_correct_claims(client):
    response = client.post(
        "/api/auth/signup",
        json={"email": "jwt@example.com", "password": "hunter22"},
    )
    assert response.status_code == 201
    token = response.cookies["session"]

    data = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
    assert data["user_id"] == response.json()["id"]
    assert data["sub"] == str(response.json()["id"])
    assert "exp" in data
    assert "iat" in data


def test_expired_jwt_returns_401(client):
    now = datetime.now(timezone.utc)
    expired_token = jwt.encode(
        {"sub": "1", "user_id": 1, "iat": now - timedelta(days=8), "exp": now - timedelta(days=1)},
        get_jwt_secret(),
        algorithm=JWT_ALGORITHM,
    )
    client.cookies.set("session", expired_token)

    response = client.get("/api/auth/me")
    assert response.status_code == 401


def test_malformed_jwt_returns_401(client):
    client.cookies.set("session", "not-a-valid-jwt")

    response = client.get("/api/auth/me")
    assert response.status_code == 401


def test_jwt_signed_with_wrong_secret_returns_401(client):
    now = datetime.now(timezone.utc)
    token = jwt.encode(
        {"sub": "1", "user_id": 1, "iat": now, "exp": now + timedelta(days=7)},
        "a-different-secret",
        algorithm=JWT_ALGORITHM,
    )
    client.cookies.set("session", token)

    response = client.get("/api/auth/me")
    assert response.status_code == 401


def test_startup_fails_fast_when_jwt_secret_key_is_missing(tmp_path, monkeypatch):
    monkeypatch.setattr(db_module, "DB_PATH", tmp_path / "test.db")
    monkeypatch.delenv("JWT_SECRET_KEY", raising=False)

    with pytest.raises(RuntimeError, match="JWT_SECRET_KEY"):
        with TestClient(app):
            pass


def test_me_after_signin_returns_correct_user(client):
    client.post("/api/auth/signup", json={"email": "jwt2@example.com", "password": "hunter22"})
    client.cookies.clear()

    client.post("/api/auth/signin", json={"email": "jwt2@example.com", "password": "hunter22"})
    response = client.get("/api/auth/me")
    assert response.status_code == 200
    assert response.json()["email"] == "jwt2@example.com"
