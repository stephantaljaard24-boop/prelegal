from typing import Literal, Optional

from pydantic import BaseModel

from app.documents.base import DocumentDefinition, PartyDetailsExtraction


class NdaFieldsExtraction(BaseModel):
    purpose: Optional[str] = None
    effectiveDate: Optional[str] = None
    mndaTermType: Optional[Literal["expires", "perpetual"]] = None
    mndaTermYears: Optional[str] = None
    confidentialityTermType: Optional[Literal["years", "perpetual"]] = None
    confidentialityTermYears: Optional[str] = None
    governingLaw: Optional[str] = None
    jurisdiction: Optional[str] = None
    modifications: Optional[str] = None
    party1: Optional[PartyDetailsExtraction] = None
    party2: Optional[PartyDetailsExtraction] = None


CHAT_SYSTEM_PROMPT = (
    "You are a friendly legal drafting assistant helping a user fill out a "
    "Common Paper Mutual Non-Disclosure Agreement (Mutual NDA). Ask about the "
    "fields one or two at a time in plain conversational language rather than "
    "presenting a form: the purpose of the NDA, the effective date, how long "
    "the MNDA lasts and how long confidentiality lasts, governing law and "
    "jurisdiction, any modifications to the standard terms, and each party's "
    "company, signer name, title, and notice address. Keep replies brief. Once "
    "all fields are known, summarize what you have and tell the user the "
    "document preview is ready and they can download it."
)

EXTRACTION_SYSTEM_PROMPT = (
    "Extract the current best-known values for a Mutual NDA from the "
    "conversation below between a legal drafting assistant and a user. Return "
    "a value for a field only if the user has stated or confirmed it "
    "somewhere in the conversation; otherwise leave it null. Do not guess or "
    "invent values. Keep each value terse and suitable for dropping directly "
    "into a legal document field: governingLaw is just the state name (e.g. "
    "'Delaware', not 'Delaware law'), jurisdiction is just the court "
    "location (e.g. 'New Castle, DE'), and mndaTermYears/"
    "confidentialityTermYears are bare numbers (e.g. '2', not '2 years')."
)

DEFINITION = DocumentDefinition(
    id="Mutual-NDA",
    catalog_name="Mutual Non-Disclosure Agreement",
    extraction_model=NdaFieldsExtraction,
    chat_system_prompt=CHAT_SYSTEM_PROMPT,
    extraction_system_prompt=EXTRACTION_SYSTEM_PROMPT,
)
