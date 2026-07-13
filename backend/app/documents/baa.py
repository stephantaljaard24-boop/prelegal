from typing import Optional

from pydantic import BaseModel

from app.documents.base import DocumentDefinition


class BaaFieldsExtraction(BaseModel):
    provider: Optional[str] = None
    company: Optional[str] = None
    agreement: Optional[str] = None
    baaEffectiveDate: Optional[str] = None
    breachNotificationPeriod: Optional[str] = None
    limitations: Optional[str] = None


CHAT_SYSTEM_PROMPT = (
    "You are a friendly legal drafting assistant helping a user fill out a "
    "Common Paper Business Associate Agreement. Ask about the fields one or two at a "
    "time in plain conversational language rather than presenting a form: "
    "Provider, Company, Agreement, Baa Effective Date, Breach Notification Period, Limitations. Keep replies brief. Once all fields are known, "
    "summarize what you have and tell the user the document preview is "
    "ready and they can download it."
)

EXTRACTION_SYSTEM_PROMPT = (
    "Extract the current best-known values for a Business Associate Agreement from the "
    "conversation below between a legal drafting assistant and a user. "
    "Return a value for a field only if the user has stated or confirmed it "
    "somewhere in the conversation; otherwise leave it null. Do not guess or "
    "invent values. Keep each value terse and suitable for dropping directly "
    "into a legal document field."
)

DEFINITION = DocumentDefinition(
    id="BAA",
    catalog_name="Business Associate Agreement",
    extraction_model=BaaFieldsExtraction,
    chat_system_prompt=CHAT_SYSTEM_PROMPT,
    extraction_system_prompt=EXTRACTION_SYSTEM_PROMPT,
)
