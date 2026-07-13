from types import SimpleNamespace

import app.chat as chat_module


class FakeResponse:
    def __init__(self, content: str) -> None:
        self.choices = [SimpleNamespace(message=SimpleNamespace(content=content))]


def _fake_completion(*, model, messages, reasoning_effort=None, extra_body=None, response_format=None):
    if response_format is not None:
        return FakeResponse(
            '{"purpose": "Evaluating a partnership", "effectiveDate": null, '
            '"mndaTermType": null, "mndaTermYears": null, '
            '"confidentialityTermType": null, "confidentialityTermYears": null, '
            '"governingLaw": null, "jurisdiction": null, "modifications": null, '
            '"party1": null, "party2": null}'
        )
    return FakeResponse("Sure, what's the purpose of this NDA?")


def _signed_in_client(client):
    client.post("/api/auth/signup", json={"email": "chat@example.com", "password": "hunter22"})
    return client


def test_chat_message_requires_auth(client):
    response = client.post("/api/chat/message", json={"messages": []})
    assert response.status_code == 401


def test_chat_message_returns_reply_and_extracted_fields(client, monkeypatch):
    monkeypatch.setattr(chat_module, "completion", _fake_completion)
    _signed_in_client(client)

    response = client.post(
        "/api/chat/message",
        json={"messages": [{"role": "user", "content": "We want to evaluate a partnership"}]},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["reply"] == "Sure, what's the purpose of this NDA?"
    assert body["fields"]["purpose"] == "Evaluating a partnership"
    assert body["fields"]["effectiveDate"] is None
    assert body["fields"]["party1"] is None


def test_chat_message_returns_502_when_reply_call_fails(client, monkeypatch):
    def _raising_completion(**kwargs):
        raise RuntimeError("upstream unavailable")

    monkeypatch.setattr(chat_module, "completion", _raising_completion)
    _signed_in_client(client)

    response = client.post("/api/chat/message", json={"messages": [{"role": "user", "content": "hi"}]})

    assert response.status_code == 502


def test_chat_message_returns_502_when_extraction_response_is_malformed(client, monkeypatch):
    def _malformed_extraction_completion(*, response_format=None, **kwargs):
        if response_format is not None:
            return FakeResponse("not valid json")
        return FakeResponse("Sure, what's the purpose of this NDA?")

    monkeypatch.setattr(chat_module, "completion", _malformed_extraction_completion)
    _signed_in_client(client)

    response = client.post("/api/chat/message", json={"messages": [{"role": "user", "content": "hi"}]})

    assert response.status_code == 502
