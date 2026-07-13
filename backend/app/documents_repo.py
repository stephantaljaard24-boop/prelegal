import json
from dataclasses import dataclass
from typing import Any, Optional

from app.db import get_connection


@dataclass(frozen=True)
class DocumentRow:
    id: int
    user_id: int
    document_type: str
    fields: dict[str, Any]
    status: str
    created_at: str
    updated_at: str


def _row_to_document(row) -> DocumentRow:
    return DocumentRow(
        id=row["id"],
        user_id=row["user_id"],
        document_type=row["document_type"],
        fields=json.loads(row["values_json"]),
        status=row["status"],
        created_at=row["created_at"],
        updated_at=row["updated_at"],
    )


def create_document(
    user_id: int, document_type: str, fields: dict[str, Any], status: str = "draft"
) -> DocumentRow:
    conn = get_connection()
    try:
        cursor = conn.execute(
            """
            INSERT INTO documents (user_id, document_type, values_json, status)
            VALUES (?, ?, ?, ?)
            """,
            (user_id, document_type, json.dumps(fields), status),
        )
        conn.commit()
        row = conn.execute(
            "SELECT * FROM documents WHERE id = ?", (cursor.lastrowid,)
        ).fetchone()
    finally:
        conn.close()
    return _row_to_document(row)


def get_document(document_id: int) -> Optional[DocumentRow]:
    conn = get_connection()
    try:
        row = conn.execute("SELECT * FROM documents WHERE id = ?", (document_id,)).fetchone()
    finally:
        conn.close()
    return _row_to_document(row) if row is not None else None


def list_documents_for_user(user_id: int) -> list[DocumentRow]:
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT * FROM documents WHERE user_id = ? ORDER BY updated_at DESC", (user_id,)
        ).fetchall()
    finally:
        conn.close()
    return [_row_to_document(row) for row in rows]


def update_document(
    document_id: int,
    *,
    fields: Optional[dict[str, Any]] = None,
    status: Optional[str] = None,
) -> Optional[DocumentRow]:
    conn = get_connection()
    try:
        existing = conn.execute(
            "SELECT * FROM documents WHERE id = ?", (document_id,)
        ).fetchone()
        if existing is None:
            return None

        next_fields = json.dumps(fields) if fields is not None else existing["values_json"]
        next_status = status if status is not None else existing["status"]

        conn.execute(
            """
            UPDATE documents
            SET values_json = ?, status = ?, updated_at = datetime('now')
            WHERE id = ?
            """,
            (next_fields, next_status, document_id),
        )
        conn.commit()
        row = conn.execute("SELECT * FROM documents WHERE id = ?", (document_id,)).fetchone()
    finally:
        conn.close()
    return _row_to_document(row)


def upsert_document(
    document_id: Optional[int],
    user_id: int,
    document_type: str,
    fields: dict[str, Any],
    status: str = "draft",
) -> DocumentRow:
    if document_id is not None:
        existing = get_document(document_id)
        if existing is not None and existing.user_id == user_id:
            updated = update_document(document_id, fields=fields, status=status)
            assert updated is not None
            return updated
    return create_document(user_id, document_type, fields, status)
