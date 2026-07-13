import secrets
import sqlite3

import bcrypt
from fastapi import APIRouter, Cookie, Depends, HTTPException, Response, status
from itsdangerous import BadSignature, URLSafeTimedSerializer

from app.db import get_connection
from app.schemas import SigninRequest, SignupRequest, UserOut

router = APIRouter(prefix="/api/auth", tags=["auth"])

SESSION_COOKIE_NAME = "session"
SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7  # 7 days

# Placeholder auth: signed cookie carrying the user id, generated fresh per
# process. Good enough to prove the users table + login flow end-to-end;
# PL-7 replaces this with real JWTs.
_SECRET_KEY = secrets.token_urlsafe(32)
_serializer = URLSafeTimedSerializer(_SECRET_KEY)


def _hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def _verify_password(password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(password.encode(), password_hash.encode())


def _set_session_cookie(response: Response, user_id: int) -> None:
    token = _serializer.dumps({"user_id": user_id})
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        max_age=SESSION_MAX_AGE_SECONDS,
    )


def get_current_user(session: str | None = Cookie(default=None)) -> UserOut:
    if session is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not signed in")

    try:
        data = _serializer.loads(session, max_age=SESSION_MAX_AGE_SECONDS)
    except BadSignature:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid session")

    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT id, email FROM users WHERE id = ?", (data["user_id"],)
        ).fetchone()
    finally:
        conn.close()

    if row is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "User no longer exists")

    return UserOut(id=row["id"], email=row["email"])


@router.post("/signup", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def signup(body: SignupRequest, response: Response) -> UserOut:
    conn = get_connection()
    try:
        try:
            cursor = conn.execute(
                "INSERT INTO users (email, password_hash) VALUES (?, ?)",
                (body.email, _hash_password(body.password)),
            )
            conn.commit()
        except sqlite3.IntegrityError:
            raise HTTPException(status.HTTP_409_CONFLICT, "Email already registered")
        user_id = cursor.lastrowid
    finally:
        conn.close()

    _set_session_cookie(response, user_id)
    return UserOut(id=user_id, email=body.email)


@router.post("/signin", response_model=UserOut)
def signin(body: SigninRequest, response: Response) -> UserOut:
    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT id, email, password_hash FROM users WHERE email = ?",
            (body.email,),
        ).fetchone()
    finally:
        conn.close()

    if row is None or not _verify_password(body.password, row["password_hash"]):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid email or password")

    _set_session_cookie(response, row["id"])
    return UserOut(id=row["id"], email=row["email"])


@router.post("/signout", status_code=status.HTTP_204_NO_CONTENT)
def signout(response: Response) -> None:
    response.delete_cookie(SESSION_COOKIE_NAME)


@router.get("/me", response_model=UserOut)
def me(current_user: UserOut = Depends(get_current_user)) -> UserOut:
    return current_user
