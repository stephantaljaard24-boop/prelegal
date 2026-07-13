import app.db as db_module


def test_init_db_is_idempotent_and_preserves_existing_rows(tmp_path, monkeypatch):
    monkeypatch.setattr(db_module, "DB_PATH", tmp_path / "t.db")

    db_module.init_db()
    conn = db_module.get_connection()
    try:
        conn.execute(
            "INSERT INTO users (email, password_hash) VALUES (?, ?)",
            ("persisted@example.com", "hash"),
        )
        conn.commit()
    finally:
        conn.close()

    db_module.init_db()

    conn = db_module.get_connection()
    try:
        row = conn.execute(
            "SELECT * FROM users WHERE email = ?", ("persisted@example.com",)
        ).fetchone()
        assert row is not None

        tables = {
            r["name"]
            for r in conn.execute("SELECT name FROM sqlite_master WHERE type = 'table'").fetchall()
        }
        assert "documents" in tables
    finally:
        conn.close()


def test_init_db_creates_documents_table_with_expected_columns(tmp_path, monkeypatch):
    monkeypatch.setattr(db_module, "DB_PATH", tmp_path / "t2.db")
    db_module.init_db()

    conn = db_module.get_connection()
    try:
        columns = {row["name"] for row in conn.execute("PRAGMA table_info(documents)").fetchall()}
    finally:
        conn.close()

    assert columns == {
        "id",
        "user_id",
        "document_type",
        "values_json",
        "status",
        "created_at",
        "updated_at",
    }
