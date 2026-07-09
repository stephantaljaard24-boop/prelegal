import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent.parent / "prelegal.db"


def init_db() -> None:
    """Recreate the database from scratch. Called once on app startup so
    every container run starts with an empty users table."""
    if DB_PATH.exists():
        DB_PATH.unlink()

    conn = get_connection()
    try:
        conn.execute(
            """
            CREATE TABLE users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            )
            """
        )
        conn.commit()
    finally:
        conn.close()


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn
