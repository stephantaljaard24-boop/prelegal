from typing import Optional

from pydantic import BaseModel

from app.documents.base import DocumentDefinition


class SlaFieldsExtraction(BaseModel):
    provider: Optional[str] = None
    customer: Optional[str] = None
    subscriptionPeriod: Optional[str] = None
    targetUptime: Optional[str] = None
    uptimeCredit: Optional[str] = None
    targetResponseTime: Optional[str] = None
    responseTimeCredit: Optional[str] = None
    supportChannel: Optional[str] = None
    scheduledDowntime: Optional[str] = None


CHAT_SYSTEM_PROMPT = (
    "You are a friendly legal drafting assistant helping a user fill out a "
    "Common Paper Service Level Agreement. Ask about the fields one or two at a "
    "time in plain conversational language rather than presenting a form: "
    "Provider, Customer, Subscription Period, Target Uptime, Uptime Credit, Target Response Time, Response Time Credit, Support Channel, Scheduled Downtime. Keep replies brief. Once all fields are known, "
    "summarize what you have and tell the user the document preview is "
    "ready and they can download it."
)

EXTRACTION_SYSTEM_PROMPT = (
    "Extract the current best-known values for a Service Level Agreement from the "
    "conversation below between a legal drafting assistant and a user. "
    "Return a value for a field only if the user has stated or confirmed it "
    "somewhere in the conversation; otherwise leave it null. Do not guess or "
    "invent values. Keep each value terse and suitable for dropping directly "
    "into a legal document field."
)

DEFINITION = DocumentDefinition(
    id="sla",
    catalog_name="Service Level Agreement",
    extraction_model=SlaFieldsExtraction,
    chat_system_prompt=CHAT_SYSTEM_PROMPT,
    extraction_system_prompt=EXTRACTION_SYSTEM_PROMPT,
)
