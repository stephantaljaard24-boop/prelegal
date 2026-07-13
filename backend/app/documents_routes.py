from fastapi import APIRouter, Depends, HTTPException, status

from app import documents_repo
from app.auth import get_current_user
from app.schemas import UserOut
from app.schemas_documents import DocumentCreateRequest, DocumentOut, DocumentUpdateRequest

router = APIRouter(prefix="/api/documents", tags=["documents"])


def _get_owned_document(document_id: int, user_id: int) -> documents_repo.DocumentRow:
    row = documents_repo.get_document(document_id)
    if row is None or row.user_id != user_id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Document not found")
    return row


@router.post("", response_model=DocumentOut, status_code=status.HTTP_201_CREATED)
def create_document(
    body: DocumentCreateRequest, current_user: UserOut = Depends(get_current_user)
) -> DocumentOut:
    row = documents_repo.create_document(
        current_user.id, body.documentType, body.fields, body.status
    )
    return DocumentOut.from_row(row)


@router.get("", response_model=list[DocumentOut])
def list_documents(current_user: UserOut = Depends(get_current_user)) -> list[DocumentOut]:
    rows = documents_repo.list_documents_for_user(current_user.id)
    return [DocumentOut.from_row(row) for row in rows]


@router.get("/{document_id}", response_model=DocumentOut)
def get_document(document_id: int, current_user: UserOut = Depends(get_current_user)) -> DocumentOut:
    row = _get_owned_document(document_id, current_user.id)
    return DocumentOut.from_row(row)


@router.put("/{document_id}", response_model=DocumentOut)
def update_document(
    document_id: int,
    body: DocumentUpdateRequest,
    current_user: UserOut = Depends(get_current_user),
) -> DocumentOut:
    _get_owned_document(document_id, current_user.id)
    row = documents_repo.update_document(document_id, fields=body.fields, status=body.status)
    assert row is not None
    return DocumentOut.from_row(row)
