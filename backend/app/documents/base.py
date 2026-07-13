from dataclasses import dataclass
from typing import Optional, Type

from pydantic import BaseModel


class PartyDetailsExtraction(BaseModel):
    company: Optional[str] = None
    printName: Optional[str] = None
    title: Optional[str] = None
    noticeAddress: Optional[str] = None
    signatureName: Optional[str] = None
    date: Optional[str] = None


@dataclass(frozen=True)
class DocumentDefinition:
    """Everything the chat endpoint needs to run a conversation for one catalog document type."""

    id: str
    catalog_name: str
    extraction_model: Type[BaseModel]
    chat_system_prompt: str
    extraction_system_prompt: str
