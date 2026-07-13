from types import SimpleNamespace

import app.chat as chat_module
from app.documents import get_definition
from app.documents.partnership_agreement import PartnershipAgreementFieldsExtraction


class FakeResponse:
    def __init__(self, content: str) -> None:
        self.choices = [SimpleNamespace(message=SimpleNamespace(content=content))]


def test_definition_registered_under_its_id():
    definition = get_definition("Partnership-Agreement")
    assert definition is not None
    assert definition.extraction_model is PartnershipAgreementFieldsExtraction


def test_extraction_model_accepts_all_null_fields():
    fields = PartnershipAgreementFieldsExtraction.model_validate({})
    assert fields.company is None


def _signed_in_client(client):
    client.post("/api/auth/signup", json={"email": "docchat@example.com", "password": "hunter22"})
    return client


def test_chat_message_routes_to_this_document_when_document_type_is_given(client, monkeypatch):
    def _fake_completion(*, model, messages, reasoning_effort=None, extra_body=None, response_format=None):
        if response_format is not None:
            return FakeResponse('{"company": "Acme, Inc.", "partner": null, "effectiveDate": null, "endDate": null, "obligations": null, "territory": null, "brandGuidelines": null, "paymentProcess": null, "paymentSchedule": null, "dpa": null, "additionalWarranties": null, "generalCapAmount": null, "increasedCapAmount": null, "increasedClaims": null, "companyCoveredClaim": null, "partnerCoveredClaim": null, "unlimitedClaims": null, "governingLaw": null, "chosenCourts": null}')
        return FakeResponse("Sure, let's get started.")

    monkeypatch.setattr(chat_module, "completion", _fake_completion)
    _signed_in_client(client)

    response = client.post(
        "/api/chat/message",
        json={
            "messages": [{"role": "user", "content": "Let's draft this"}],
            "documentType": "Partnership-Agreement",
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["documentType"] == "Partnership-Agreement"
    assert body["fields"]["company"] == "Acme, Inc."
