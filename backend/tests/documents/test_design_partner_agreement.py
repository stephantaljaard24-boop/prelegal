from types import SimpleNamespace

import app.chat as chat_module
from app.documents import get_definition
from app.documents.design_partner_agreement import DesignPartnerAgreementFieldsExtraction


class FakeResponse:
    def __init__(self, content: str) -> None:
        self.choices = [SimpleNamespace(message=SimpleNamespace(content=content))]


def test_definition_registered_under_its_id():
    definition = get_definition("design-partner-agreement")
    assert definition is not None
    assert definition.extraction_model is DesignPartnerAgreementFieldsExtraction


def test_extraction_model_accepts_all_null_fields():
    fields = DesignPartnerAgreementFieldsExtraction.model_validate({})
    assert fields.provider is None


def _signed_in_client(client):
    client.post("/api/auth/signup", json={"email": "docchat@example.com", "password": "hunter22"})
    return client


def test_chat_message_routes_to_this_document_when_document_type_is_given(client, monkeypatch):
    def _fake_completion(*, model, messages, reasoning_effort=None, extra_body=None, response_format=None):
        if response_format is not None:
            return FakeResponse('{"provider": "Acme, Inc.", "partner": null, "program": null, "term": null, "fees": null, "effectiveDate": null, "governingLaw": null, "chosenCourts": null, "noticeAddress": null}')
        return FakeResponse("Sure, let's get started.")

    monkeypatch.setattr(chat_module, "completion", _fake_completion)
    _signed_in_client(client)

    response = client.post(
        "/api/chat/message",
        json={
            "messages": [{"role": "user", "content": "Let's draft this"}],
            "documentType": "design-partner-agreement",
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["documentType"] == "design-partner-agreement"
    assert body["fields"]["provider"] == "Acme, Inc."
