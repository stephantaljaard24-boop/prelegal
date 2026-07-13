from typing import Any, Literal, Optional

from pydantic import BaseModel


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage]
    documentType: Optional[str] = None
    documentId: Optional[int] = None


class ChatResponse(BaseModel):
    reply: str
    documentType: Optional[str] = None
    fields: Optional[dict[str, Any]] = None
    documentId: Optional[int] = None
