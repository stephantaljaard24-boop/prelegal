from fastapi import APIRouter, Depends, HTTPException, status
from litellm import completion

from app.auth import get_current_user
from app.schemas import UserOut
from app.schemas_chat import ChatRequest, ChatResponse, NdaFieldsExtraction

router = APIRouter(prefix="/api/chat", tags=["chat"])

MODEL = "openrouter/openai/gpt-oss-120b"
EXTRA_BODY = {"provider": {"order": ["cerebras"]}}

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


def _messages_payload(request: ChatRequest) -> list[dict[str, str]]:
    return [{"role": message.role, "content": message.content} for message in request.messages]


_LLM_UNAVAILABLE_DETAIL = "The AI assistant is temporarily unavailable, please try again."


@router.post("/message", response_model=ChatResponse)
def send_message(body: ChatRequest, current_user: UserOut = Depends(get_current_user)) -> ChatResponse:
    history = _messages_payload(body)

    try:
        reply_response = completion(
            model=MODEL,
            messages=[{"role": "system", "content": CHAT_SYSTEM_PROMPT}, *history],
            reasoning_effort="low",
            extra_body=EXTRA_BODY,
        )
        reply = reply_response.choices[0].message.content
    except Exception as exc:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, _LLM_UNAVAILABLE_DETAIL) from exc

    if not reply:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, _LLM_UNAVAILABLE_DETAIL)

    try:
        extraction_response = completion(
            model=MODEL,
            messages=[
                {"role": "system", "content": EXTRACTION_SYSTEM_PROMPT},
                *history,
                {"role": "assistant", "content": reply},
            ],
            response_format=NdaFieldsExtraction,
            reasoning_effort="low",
            extra_body=EXTRA_BODY,
        )
        fields = NdaFieldsExtraction.model_validate_json(extraction_response.choices[0].message.content)
    except Exception as exc:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, _LLM_UNAVAILABLE_DETAIL) from exc

    return ChatResponse(reply=reply, fields=fields)
