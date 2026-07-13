from typing import Optional

from pydantic import BaseModel

from app.documents.base import DocumentDefinition


class AiAddendumFieldsExtraction(BaseModel):
    provider: Optional[str] = None
    customer: Optional[str] = None
    trainingData: Optional[str] = None
    trainingPurposes: Optional[str] = None
    trainingRestrictions: Optional[str] = None
    improvementRestrictions: Optional[str] = None


CHAT_SYSTEM_PROMPT = (
    "You are a friendly legal drafting assistant helping a user fill out a "
    "Common Paper AI Addendum. Ask about the fields one or two at a "
    "time in plain conversational language rather than presenting a form: "
    "Provider, Customer, Training Data, Training Purposes, Training Restrictions, Improvement Restrictions. Keep replies brief. Once all fields are known, "
    "summarize what you have and tell the user the document preview is "
    "ready and they can download it."
)

EXTRACTION_SYSTEM_PROMPT = (
    "Extract the current best-known values for a AI Addendum from the "
    "conversation below between a legal drafting assistant and a user. "
    "Return a value for a field only if the user has stated or confirmed it "
    "somewhere in the conversation; otherwise leave it null. Do not guess or "
    "invent values. Keep each value terse and suitable for dropping directly "
    "into a legal document field."
)

DEFINITION = DocumentDefinition(
    id="AI-Addendum",
    catalog_name="AI Addendum",
    extraction_model=AiAddendumFieldsExtraction,
    chat_system_prompt=CHAT_SYSTEM_PROMPT,
    extraction_system_prompt=EXTRACTION_SYSTEM_PROMPT,
)
