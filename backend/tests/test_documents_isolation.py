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


def test_user_cannot_list_other_users_documents(client):
    client.post("/api/auth/signup", json={"email": "a@example.com", "password": "hunter22"})
    client.post("/api/documents", json={"documentType": "Mutual-NDA", "fields": {}})
    client.cookies.clear()

    client.post("/api/auth/signup", json={"email": "b@example.com", "password": "hunter22"})
    listing = client.get("/api/documents")
    assert listing.status_code == 200
    assert listing.json() == []


def test_user_cannot_get_other_users_document_by_id(client):
    client.post("/api/auth/signup", json={"email": "a@example.com", "password": "hunter22"})
    created = client.post("/api/documents", json={"documentType": "Mutual-NDA", "fields": {}})
    document_id = created.json()["id"]
    client.cookies.clear()

    client.post("/api/auth/signup", json={"email": "b@example.com", "password": "hunter22"})
    response = client.get(f"/api/documents/{document_id}")
    assert response.status_code == 404


def test_user_cannot_update_other_users_document(client):
    client.post("/api/auth/signup", json={"email": "a@example.com", "password": "hunter22"})
    created = client.post(
        "/api/documents", json={"documentType": "Mutual-NDA", "fields": {"purpose": "original"}}
    )
    document_id = created.json()["id"]
    client.cookies.clear()

    client.post("/api/auth/signup", json={"email": "b@example.com", "password": "hunter22"})
    update = client.put(
        f"/api/documents/{document_id}", json={"fields": {"purpose": "hijacked"}}
    )
    assert update.status_code == 404
    client.cookies.clear()

    client.post("/api/auth/signin", json={"email": "a@example.com", "password": "hunter22"})
    fetched = client.get(f"/api/documents/{document_id}")
    assert fetched.json()["fields"] == {"purpose": "original"}


def test_chat_upserts_document_scoped_to_authenticated_user(client, monkeypatch):
    monkeypatch.setattr(chat_module, "completion", _fake_completion)

    client.post("/api/auth/signup", json={"email": "a@example.com", "password": "hunter22"})
    response = client.post(
        "/api/chat/message",
        json={
            "messages": [{"role": "user", "content": "We want to evaluate a partnership"}],
            "documentType": "Mutual-NDA",
        },
    )
    assert response.status_code == 200
    document_id = response.json()["documentId"]
    assert document_id is not None

    fetched = client.get(f"/api/documents/{document_id}")
    assert fetched.status_code == 200
    client.cookies.clear()

    client.post("/api/auth/signup", json={"email": "b@example.com", "password": "hunter22"})
    fetched_as_other = client.get(f"/api/documents/{document_id}")
    assert fetched_as_other.status_code == 404


def test_chat_reuses_the_same_document_across_multiple_turns(client, monkeypatch):
    monkeypatch.setattr(chat_module, "completion", _fake_completion)
    client.post("/api/auth/signup", json={"email": "a@example.com", "password": "hunter22"})

    first = client.post(
        "/api/chat/message",
        json={
            "messages": [{"role": "user", "content": "We want to evaluate a partnership"}],
            "documentType": "Mutual-NDA",
        },
    )
    first_document_id = first.json()["documentId"]

    second = client.post(
        "/api/chat/message",
        json={
            "messages": [
                {"role": "user", "content": "We want to evaluate a partnership"},
                {"role": "assistant", "content": "Sure, what's the purpose of this NDA?"},
                {"role": "user", "content": "Governing law should be Delaware"},
            ],
            "documentType": "Mutual-NDA",
            "documentId": first_document_id,
        },
    )
    assert second.json()["documentId"] == first_document_id

    listing = client.get("/api/documents")
    assert len(listing.json()) == 1


def test_chat_with_a_foreign_document_id_does_not_overwrite_it(client, monkeypatch):
    monkeypatch.setattr(chat_module, "completion", _fake_completion)

    client.post("/api/auth/signup", json={"email": "a@example.com", "password": "hunter22"})
    original = client.post(
        "/api/documents",
        json={"documentType": "Mutual-NDA", "fields": {"purpose": "original"}},
    )
    victim_document_id = original.json()["id"]
    client.cookies.clear()

    client.post("/api/auth/signup", json={"email": "b@example.com", "password": "hunter22"})
    response = client.post(
        "/api/chat/message",
        json={
            "messages": [{"role": "user", "content": "We want to evaluate a partnership"}],
            "documentType": "Mutual-NDA",
            "documentId": victim_document_id,
        },
    )
    assert response.status_code == 200
    returned_document_id = response.json()["documentId"]
    assert returned_document_id != victim_document_id
    client.cookies.clear()

    client.post("/api/auth/signin", json={"email": "a@example.com", "password": "hunter22"})
    victim_document = client.get(f"/api/documents/{victim_document_id}")
    assert victim_document.json()["fields"] == {"purpose": "original"}
