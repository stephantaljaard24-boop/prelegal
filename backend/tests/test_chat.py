from types import SimpleNamespace

import app.chat as chat_module


class FakeResponse:
    def __init__(self, content: str) -> None:
        self.choices = [SimpleNamespace(message=SimpleNamespace(content=content))]


NDA_FIELDS_JSON = (
    '{"purpose": "Evaluating a partnership", "effectiveDate": null, '
    '"mndaTermType": null, "mndaTermYears": null, '
    '"confidentialityTermType": null, "confidentialityTermYears": null, '
    '"governingLaw": null, "jurisdiction": null, "modifications": null, '
    '"party1": null, "party2": null}'
)


def _fake_completion(*, model, messages, reasoning_effort=None, extra_body=None, response_format=None):
    if response_format is not None:
        return FakeResponse(NDA_FIELDS_JSON)
    return FakeResponse("Sure, what's the purpose of this NDA?")


def _signed_in_client(client):
    client.post("/api/auth/signup", json={"email": "chat@example.com", "password": "hunter22"})
    return client


def test_chat_message_requires_auth(client):
    response = client.post("/api/chat/message", json={"messages": []})
    assert response.status_code == 401


def test_chat_message_returns_reply_and_extracted_fields_for_a_known_document_type(client, monkeypatch):
    monkeypatch.setattr(chat_module, "completion", _fake_completion)
    _signed_in_client(client)

    response = client.post(
        "/api/chat/message",
        json={
            "messages": [{"role": "user", "content": "We want to evaluate a partnership"}],
            "documentType": "Mutual-NDA",
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["documentType"] == "Mutual-NDA"
    assert body["reply"] == "Sure, what's the purpose of this NDA?"
    assert body["fields"]["purpose"] == "Evaluating a partnership"
    assert body["fields"]["effectiveDate"] is None
    assert body["fields"]["party1"] is None


def test_chat_message_returns_400_for_an_unknown_document_type(client, monkeypatch):
    monkeypatch.setattr(chat_module, "completion", _fake_completion)
    _signed_in_client(client)

    response = client.post(
        "/api/chat/message",
        json={"messages": [{"role": "user", "content": "hi"}], "documentType": "not-a-real-document"},
    )

    assert response.status_code == 400


def test_chat_message_classifies_the_document_type_when_none_is_given(client, monkeypatch):
    def _classifying_completion(*, response_format=None, **kwargs):
        if response_format is not None:
            return FakeResponse('{"documentId": "Mutual-NDA", "reply": null}')
        return FakeResponse("Sure, what's the purpose of this NDA?")

    monkeypatch.setattr(chat_module, "completion", _classifying_completion)
    _signed_in_client(client)

    response = client.post(
        "/api/chat/message",
        json={"messages": [{"role": "user", "content": "I need a mutual NDA"}]},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["documentType"] == "Mutual-NDA"
    assert body["fields"] is not None


def test_chat_message_asks_a_clarifying_question_when_classification_is_unresolved(client, monkeypatch):
    def _unresolved_completion(*, response_format=None, **kwargs):
        assert response_format is not None
        return FakeResponse('{"documentId": null, "reply": "Could you tell me more about what you need?"}')

    monkeypatch.setattr(chat_module, "completion", _unresolved_completion)
    _signed_in_client(client)

    response = client.post(
        "/api/chat/message",
        json={"messages": [{"role": "user", "content": "I need some kind of contract"}]},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["documentType"] is None
    assert body["fields"] is None
    assert body["reply"] == "Could you tell me more about what you need?"


def test_chat_message_suggests_the_closest_document_for_an_unsupported_request(client, monkeypatch):
    def _unsupported_completion(*, response_format=None, **kwargs):
        assert response_format is not None
        return FakeResponse(
            '{"documentId": null, "reply": '
            '"We can\'t draft an employment contract, but a Pilot Agreement might be close -- '
            'would that work?"}'
        )

    monkeypatch.setattr(chat_module, "completion", _unsupported_completion)
    _signed_in_client(client)

    response = client.post(
        "/api/chat/message",
        json={"messages": [{"role": "user", "content": "I need an employment contract"}]},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["documentType"] is None
    assert "Pilot Agreement" in body["reply"]


def test_chat_message_returns_502_when_reply_call_fails(client, monkeypatch):
    def _raising_completion(**kwargs):
        raise RuntimeError("upstream unavailable")

    monkeypatch.setattr(chat_module, "completion", _raising_completion)
    _signed_in_client(client)

    response = client.post(
        "/api/chat/message",
        json={"messages": [{"role": "user", "content": "hi"}], "documentType": "Mutual-NDA"},
    )

    assert response.status_code == 502


def test_chat_message_returns_502_when_extraction_response_is_malformed(client, monkeypatch):
    def _malformed_extraction_completion(*, response_format=None, **kwargs):
        if response_format is not None:
            return FakeResponse("not valid json")
        return FakeResponse("Sure, what's the purpose of this NDA?")

    monkeypatch.setattr(chat_module, "completion", _malformed_extraction_completion)
    _signed_in_client(client)

    response = client.post(
        "/api/chat/message",
        json={"messages": [{"role": "user", "content": "hi"}], "documentType": "Mutual-NDA"},
    )

    assert response.status_code == 502


def test_chat_message_returns_502_when_classification_call_fails(client, monkeypatch):
    def _raising_completion(**kwargs):
        raise RuntimeError("upstream unavailable")

    monkeypatch.setattr(chat_module, "completion", _raising_completion)
    _signed_in_client(client)

    response = client.post(
        "/api/chat/message",
        json={"messages": [{"role": "user", "content": "hi"}]},
    )

    assert response.status_code == 502
