def test_health(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_me_requires_auth(client):
    response = client.get("/api/auth/me")
    assert response.status_code == 401


def test_signup_creates_user_and_session(client):
    response = client.post(
        "/api/auth/signup",
        json={"email": "a@example.com", "password": "hunter22"},
    )
    assert response.status_code == 201
    assert response.json()["email"] == "a@example.com"
    assert "session" in response.cookies

    me = client.get("/api/auth/me")
    assert me.status_code == 200
    assert me.json()["email"] == "a@example.com"


def test_signup_duplicate_email_rejected(client):
    payload = {"email": "dupe@example.com", "password": "hunter22"}
    first = client.post("/api/auth/signup", json=payload)
    assert first.status_code == 201

    second = client.post("/api/auth/signup", json=payload)
    assert second.status_code == 409


def test_signin_with_correct_credentials(client):
    client.post(
        "/api/auth/signup",
        json={"email": "b@example.com", "password": "hunter22"},
    )
    client.cookies.clear()

    response = client.post(
        "/api/auth/signin",
        json={"email": "b@example.com", "password": "hunter22"},
    )
    assert response.status_code == 200
    assert "session" in response.cookies


def test_signin_with_wrong_password_rejected(client):
    client.post(
        "/api/auth/signup",
        json={"email": "c@example.com", "password": "hunter22"},
    )
    client.cookies.clear()

    response = client.post(
        "/api/auth/signin",
        json={"email": "c@example.com", "password": "wrong-password"},
    )
    assert response.status_code == 401


def test_signout_clears_session(client):
    client.post(
        "/api/auth/signup",
        json={"email": "d@example.com", "password": "hunter22"},
    )

    signout = client.post("/api/auth/signout")
    assert signout.status_code == 204

    me = client.get("/api/auth/me")
    assert me.status_code == 401
