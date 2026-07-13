from typing import Optional

from pydantic import BaseModel

from app.documents.base import DocumentDefinition


class SoftwareLicenseAgreementFieldsExtraction(BaseModel):
    provider: Optional[str] = None
    customer: Optional[str] = None
    effectiveDate: Optional[str] = None
    subscriptionPeriod: Optional[str] = None
    permittedUses: Optional[str] = None
    licenseLimits: Optional[str] = None
    orderDate: Optional[str] = None
    nonRenewalNoticeDate: Optional[str] = None
    paymentProcess: Optional[str] = None
    warrantyPeriod: Optional[str] = None
    deletionProcedure: Optional[str] = None
    additionalWarranties: Optional[str] = None
    generalCapAmount: Optional[str] = None
    increasedCapAmount: Optional[str] = None
    increasedClaims: Optional[str] = None
    providerCoveredClaim: Optional[str] = None
    customerCoveredClaim: Optional[str] = None
    unlimitedClaims: Optional[str] = None
    governingLaw: Optional[str] = None
    chosenCourts: Optional[str] = None


CHAT_SYSTEM_PROMPT = (
    "You are a friendly legal drafting assistant helping a user fill out a "
    "Common Paper Software License Agreement. Ask about the fields one or two at a "
    "time in plain conversational language rather than presenting a form: "
    "Provider, Customer, Effective Date, Subscription Period, Permitted Uses, License Limits, Order Date, Non Renewal Notice Date, Payment Process, Warranty Period, Deletion Procedure, Additional Warranties, General Cap Amount, Increased Cap Amount, Increased Claims, Provider Covered Claim, Customer Covered Claim, Unlimited Claims, Governing Law, Chosen Courts. Keep replies brief. Once all fields are known, "
    "summarize what you have and tell the user the document preview is "
    "ready and they can download it."
)

EXTRACTION_SYSTEM_PROMPT = (
    "Extract the current best-known values for a Software License Agreement from the "
    "conversation below between a legal drafting assistant and a user. "
    "Return a value for a field only if the user has stated or confirmed it "
    "somewhere in the conversation; otherwise leave it null. Do not guess or "
    "invent values. Keep each value terse and suitable for dropping directly "
    "into a legal document field."
)

DEFINITION = DocumentDefinition(
    id="Software-License-Agreement",
    catalog_name="Software License Agreement",
    extraction_model=SoftwareLicenseAgreementFieldsExtraction,
    chat_system_prompt=CHAT_SYSTEM_PROMPT,
    extraction_system_prompt=EXTRACTION_SYSTEM_PROMPT,
)
