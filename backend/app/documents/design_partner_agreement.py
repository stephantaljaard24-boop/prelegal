from typing import Optional

from pydantic import BaseModel

from app.documents.base import DocumentDefinition


class DesignPartnerAgreementFieldsExtraction(BaseModel):
    provider: Optional[str] = None
    partner: Optional[str] = None
    program: Optional[str] = None
    term: Optional[str] = None
    fees: Optional[str] = None
    effectiveDate: Optional[str] = None
    governingLaw: Optional[str] = None
    chosenCourts: Optional[str] = None
    noticeAddress: Optional[str] = None


CHAT_SYSTEM_PROMPT = (
    "You are a friendly legal drafting assistant helping a user fill out a "
    "Common Paper Design Partner Agreement. Ask about the fields one or two at a "
    "time in plain conversational language rather than presenting a form: "
    "Provider, Partner, Program, Term, Fees, Effective Date, Governing Law, Chosen Courts, Notice Address. Keep replies brief. Once all fields are known, "
    "summarize what you have and tell the user the document preview is "
    "ready and they can download it."
)

EXTRACTION_SYSTEM_PROMPT = (
    "Extract the current best-known values for a Design Partner Agreement from the "
    "conversation below between a legal drafting assistant and a user. "
    "Return a value for a field only if the user has stated or confirmed it "
    "somewhere in the conversation; otherwise leave it null. Do not guess or "
    "invent values. Keep each value terse and suitable for dropping directly "
    "into a legal document field."
)

DEFINITION = DocumentDefinition(
    id="design-partner-agreement",
    catalog_name="Design Partner Agreement",
    extraction_model=DesignPartnerAgreementFieldsExtraction,
    chat_system_prompt=CHAT_SYSTEM_PROMPT,
    extraction_system_prompt=EXTRACTION_SYSTEM_PROMPT,
)
