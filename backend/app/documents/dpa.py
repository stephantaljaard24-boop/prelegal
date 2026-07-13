from typing import Optional

from pydantic import BaseModel

from app.documents.base import DocumentDefinition


class DpaFieldsExtraction(BaseModel):
    provider: Optional[str] = None
    customer: Optional[str] = None
    agreement: Optional[str] = None
    categoriesOfPersonalData: Optional[str] = None
    categoriesOfDataSubjects: Optional[str] = None
    specialCategoryData: Optional[str] = None
    specialCategoryDataRestrictionsOrSafeguards: Optional[str] = None
    natureAndPurposeOfProcessing: Optional[str] = None
    durationOfProcessing: Optional[str] = None
    frequencyOfTransfer: Optional[str] = None
    approvedSubprocessors: Optional[str] = None
    governingMemberState: Optional[str] = None
    securityPolicy: Optional[str] = None
    providerSecurityContact: Optional[str] = None


CHAT_SYSTEM_PROMPT = (
    "You are a friendly legal drafting assistant helping a user fill out a "
    "Common Paper Data Processing Agreement. Ask about the fields one or two at a "
    "time in plain conversational language rather than presenting a form: "
    "Provider, Customer, Agreement, Categories Of Personal Data, Categories Of Data Subjects, Special Category Data, Special Category Data Restrictions Or Safeguards, Nature And Purpose Of Processing, Duration Of Processing, Frequency Of Transfer, Approved Subprocessors, Governing Member State, Security Policy, Provider Security Contact. Keep replies brief. Once all fields are known, "
    "summarize what you have and tell the user the document preview is "
    "ready and they can download it."
)

EXTRACTION_SYSTEM_PROMPT = (
    "Extract the current best-known values for a Data Processing Agreement from the "
    "conversation below between a legal drafting assistant and a user. "
    "Return a value for a field only if the user has stated or confirmed it "
    "somewhere in the conversation; otherwise leave it null. Do not guess or "
    "invent values. Keep each value terse and suitable for dropping directly "
    "into a legal document field."
)

DEFINITION = DocumentDefinition(
    id="DPA",
    catalog_name="Data Processing Agreement",
    extraction_model=DpaFieldsExtraction,
    chat_system_prompt=CHAT_SYSTEM_PROMPT,
    extraction_system_prompt=EXTRACTION_SYSTEM_PROMPT,
)
