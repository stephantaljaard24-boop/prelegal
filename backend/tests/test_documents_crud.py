def _signed_up_client(client, email="docs@example.com"):
    client.post("/api/auth/signup", json={"email": email, "password": "hunter22"})
    return client


def test_create_document_requires_auth(client):
    response = client.post("/api/documents", json={"documentType": "Mutual-NDA", "fields": {}})
    assert response.status_code == 401


def test_create_list_get_document_happy_path(client):
    _signed_up_client(client)

    create = client.post(
        "/api/documents",
        json={"documentType": "Mutual-NDA", "fields": {"purpose": "Testing"}},
    )
    assert create.status_code == 201
    body = create.json()
    assert body["documentType"] == "Mutual-NDA"
    assert body["fields"] == {"purpose": "Testing"}
    assert body["status"] == "draft"

    listing = client.get("/api/documents")
    assert listing.status_code == 200
    assert len(listing.json()) == 1
    assert listing.json()[0]["id"] == body["id"]

    fetched = client.get(f"/api/documents/{body['id']}")
    assert fetched.status_code == 200
    assert fetched.json() == body


def test_update_document_fields_and_status(client):
    _signed_up_client(client)
    create = client.post(
        "/api/documents",
        json={"documentType": "Mutual-NDA", "fields": {"purpose": "Testing"}},
    )
    document_id = create.json()["id"]

    update = client.put(
        f"/api/documents/{document_id}",
        json={"fields": {"purpose": "Updated"}, "status": "finished"},
    )
    assert update.status_code == 200
    body = update.json()
    assert body["fields"] == {"purpose": "Updated"}
    assert body["status"] == "finished"
    assert body["updatedAt"] >= body["createdAt"]


def test_update_document_with_empty_body_leaves_fields_and_status_unchanged(client):
    _signed_up_client(client)
    create = client.post(
        "/api/documents",
        json={"documentType": "Mutual-NDA", "fields": {"purpose": "Testing"}},
    )
    body = create.json()

    update = client.put(f"/api/documents/{body['id']}", json={})
    assert update.status_code == 200
    assert update.json()["fields"] == body["fields"]
    assert update.json()["status"] == body["status"]


def test_get_nonexistent_document_returns_404(client):
    _signed_up_client(client)
    response = client.get("/api/documents/999")
    assert response.status_code == 404


def test_values_json_round_trip_preserves_nested_structure(client):
    _signed_up_client(client)
    nested_fields = {"party1": {"company": "Acme", "signers": ["A", "B"]}, "count": 2}

    create = client.post(
        "/api/documents", json={"documentType": "Mutual-NDA", "fields": nested_fields}
    )
    assert create.status_code == 201
    assert create.json()["fields"] == nested_fields

    fetched = client.get(f"/api/documents/{create.json()['id']}")
    assert fetched.json()["fields"] == nested_fields
