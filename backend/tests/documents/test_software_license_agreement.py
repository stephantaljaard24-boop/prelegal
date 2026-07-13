from types import SimpleNamespace

import app.chat as chat_module
from app.documents import get_definition
from app.documents.software_license_agreement import SoftwareLicenseAgreementFieldsExtraction


class FakeResponse:
    def __init__(self, content: str) -> None:
        self.choices = [SimpleNamespace(message=SimpleNamespace(content=content))]


def test_definition_registered_under_its_id():
    definition = get_definition("Software-License-Agreement")
    assert definition is not None
    assert definition.extraction_model is SoftwareLicenseAgreementFieldsExtraction


def test_extraction_model_accepts_all_null_fields():
    fields = SoftwareLicenseAgreementFieldsExtraction.model_validate({})
    assert fields.provider is None


def _signed_in_client(client):
    client.post("/api/auth/signup", json={"email": "docchat@example.com", "password": "hunter22"})
    return client


def test_chat_message_routes_to_this_document_when_document_type_is_given(client, monkeypatch):
    def _fake_completion(*, model, messages, reasoning_effort=None, extra_body=None, response_format=None):
        if response_format is not None:
            return FakeResponse('{"provider": "Acme, Inc.", "customer": null, "effectiveDate": null, "subscriptionPeriod": null, "permittedUses": null, "licenseLimits": null, "orderDate": null, "nonRenewalNoticeDate": null, "paymentProcess": null, "warrantyPeriod": null, "deletionProcedure": null, "additionalWarranties": null, "generalCapAmount": null, "increasedCapAmount": null, "increasedClaims": null, "providerCoveredClaim": null, "customerCoveredClaim": null, "unlimitedClaims": null, "governingLaw": null, "chosenCourts": null}')
        return FakeResponse("Sure, let's get started.")

    monkeypatch.setattr(chat_module, "completion", _fake_completion)
    _signed_in_client(client)

    response = client.post(
        "/api/chat/message",
        json={
            "messages": [{"role": "user", "content": "Let's draft this"}],
            "documentType": "Software-License-Agreement",
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["documentType"] == "Software-License-Agreement"
    assert body["fields"]["provider"] == "Acme, Inc."
