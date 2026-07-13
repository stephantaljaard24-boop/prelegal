from typing import Optional

from pydantic import BaseModel

from app.documents.catalog_data import build_catalog_listing

CATALOG_LISTING = build_catalog_listing()

CLASSIFICATION_SYSTEM_PROMPT = (
    "You are the intake assistant for a legal document drafting tool. The tool "
    "can only draft the following document types:\n\n"
    f"{CATALOG_LISTING}\n\n"
    "Read the conversation below and decide which document the user wants. "
    "Return documentId set to the exact id string of the best-matching "
    "document once you're confident, and leave reply null in that case -- a "
    "separate assistant will take over the conversation for that document.\n\n"
    "If the user hasn't said enough yet to tell which document they want, "
    "leave documentId null and use reply to ask a short clarifying question.\n\n"
    "If the user is clearly asking for something this tool cannot draft (for "
    "example an employment contract, a will, or a lease), leave documentId "
    "null, and use reply to briefly explain that document isn't supported and "
    "suggest the single closest document from the list above by name, asking "
    "if that would work instead."
)


class DocumentClassification(BaseModel):
    documentId: Optional[str] = None
    reply: Optional[str] = None


DEFAULT_CLARIFYING_REPLY = "Which of our supported documents would you like to draft?"
