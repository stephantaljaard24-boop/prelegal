from fastapi import APIRouter, Depends, HTTPException, status
from litellm import completion

from app import documents_repo
from app.auth import get_current_user
from app.documents import get_definition
from app.documents.classification import (
    CLASSIFICATION_SYSTEM_PROMPT,
    DEFAULT_CLARIFYING_REPLY,
    DocumentClassification,
)
from app.schemas import UserOut
from app.schemas_chat import ChatRequest, ChatResponse

router = APIRouter(prefix="/api/chat", tags=["chat"])

MODEL = "openrouter/openai/gpt-oss-120b"
EXTRA_BODY = {"provider": {"order": ["cerebras"]}}

_LLM_UNAVAILABLE_DETAIL = "The AI assistant is temporarily unavailable, please try again."


def _messages_payload(request: ChatRequest) -> list[dict[str, str]]:
    return [{"role": message.role, "content": message.content} for message in request.messages]


def _classify_document(history: list[dict[str, str]]) -> DocumentClassification:
    try:
        response = completion(
            model=MODEL,
            messages=[{"role": "system", "content": CLASSIFICATION_SYSTEM_PROMPT}, *history],
            response_format=DocumentClassification,
            reasoning_effort="low",
            extra_body=EXTRA_BODY,
        )
        return DocumentClassification.model_validate_json(response.choices[0].message.content)
    except Exception as exc:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, _LLM_UNAVAILABLE_DETAIL) from exc


@router.post("/message", response_model=ChatResponse)
def send_message(body: ChatRequest, current_user: UserOut = Depends(get_current_user)) -> ChatResponse:
    history = _messages_payload(body)

    document_id = body.documentType
    if document_id is None:
        classification = _classify_document(history)
        if classification.documentId is None:
            return ChatResponse(
                reply=classification.reply or DEFAULT_CLARIFYING_REPLY,
                documentType=None,
                fields=None,
                documentId=None,
            )
        document_id = classification.documentId

    definition = get_definition(document_id)
    if definition is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"Unknown documentType '{document_id}'")

    try:
        reply_response = completion(
            model=MODEL,
            messages=[{"role": "system", "content": definition.chat_system_prompt}, *history],
            reasoning_effort="low",
            extra_body=EXTRA_BODY,
        )
        reply = reply_response.choices[0].message.content
    except Exception as exc:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, _LLM_UNAVAILABLE_DETAIL) from exc

    if not reply:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, _LLM_UNAVAILABLE_DETAIL)

    try:
        extraction_response = completion(
            model=MODEL,
            messages=[
                {"role": "system", "content": definition.extraction_system_prompt},
                *history,
                {"role": "assistant", "content": reply},
            ],
            response_format=definition.extraction_model,
            reasoning_effort="low",
            extra_body=EXTRA_BODY,
        )
        fields = definition.extraction_model.model_validate_json(
            extraction_response.choices[0].message.content
        )
    except Exception as exc:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, _LLM_UNAVAILABLE_DETAIL) from exc

    field_values = fields.model_dump()
    document_row = documents_repo.upsert_document(
        document_id=body.documentId,
        user_id=current_user.id,
        document_type=document_id,
        fields=field_values,
        status="draft",
    )

    return ChatResponse(
        reply=reply,
        documentType=document_id,
        fields=field_values,
        documentId=document_row.id,
    )
