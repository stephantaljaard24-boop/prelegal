from typing import Any, Literal, Optional

from pydantic import BaseModel

from app.documents_repo import DocumentRow


class DocumentOut(BaseModel):
    id: int
    documentType: str
    fields: dict[str, Any]
    status: Literal["draft", "finished"]
    createdAt: str
    updatedAt: str

    @classmethod
    def from_row(cls, row: DocumentRow) -> "DocumentOut":
        return cls(
            id=row.id,
            documentType=row.document_type,
            fields=row.fields,
            status=row.status,  # type: ignore[arg-type]
            createdAt=row.created_at,
            updatedAt=row.updated_at,
        )


class DocumentCreateRequest(BaseModel):
    documentType: str
    fields: dict[str, Any] = {}
    status: Literal["draft", "finished"] = "draft"


class DocumentUpdateRequest(BaseModel):
    fields: Optional[dict[str, Any]] = None
    status: Optional[Literal["draft", "finished"]] = None
