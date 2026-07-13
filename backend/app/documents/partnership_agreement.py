from typing import Optional

from pydantic import BaseModel

from app.documents.base import DocumentDefinition


class PartnershipAgreementFieldsExtraction(BaseModel):
    company: Optional[str] = None
    partner: Optional[str] = None
    effectiveDate: Optional[str] = None
    endDate: Optional[str] = None
    obligations: Optional[str] = None
    territory: Optional[str] = None
    brandGuidelines: Optional[str] = None
    paymentProcess: Optional[str] = None
    paymentSchedule: Optional[str] = None
    dpa: Optional[str] = None
    additionalWarranties: Optional[str] = None
    generalCapAmount: Optional[str] = None
    increasedCapAmount: Optional[str] = None
    increasedClaims: Optional[str] = None
    companyCoveredClaim: Optional[str] = None
    partnerCoveredClaim: Optional[str] = None
    unlimitedClaims: Optional[str] = None
    governingLaw: Optional[str] = None
    chosenCourts: Optional[str] = None


CHAT_SYSTEM_PROMPT = (
    "You are a friendly legal drafting assistant helping a user fill out a "
    "Common Paper Partnership Agreement. Ask about the fields one or two at a "
    "time in plain conversational language rather than presenting a form: "
    "Company, Partner, Effective Date, End Date, Obligations, Territory, Brand Guidelines, Payment Process, Payment Schedule, DPA, Additional Warranties, General Cap Amount, Increased Cap Amount, Increased Claims, Company Covered Claim, Partner Covered Claim, Unlimited Claims, Governing Law, Chosen Courts. Keep replies brief. Once all fields are known, "
    "summarize what you have and tell the user the document preview is "
    "ready and they can download it."
)

EXTRACTION_SYSTEM_PROMPT = (
    "Extract the current best-known values for a Partnership Agreement from the "
    "conversation below between a legal drafting assistant and a user. "
    "Return a value for a field only if the user has stated or confirmed it "
    "somewhere in the conversation; otherwise leave it null. Do not guess or "
    "invent values. Keep each value terse and suitable for dropping directly "
    "into a legal document field."
)

DEFINITION = DocumentDefinition(
    id="Partnership-Agreement",
    catalog_name="Partnership Agreement",
    extraction_model=PartnershipAgreementFieldsExtraction,
    chat_system_prompt=CHAT_SYSTEM_PROMPT,
    extraction_system_prompt=EXTRACTION_SYSTEM_PROMPT,
)
