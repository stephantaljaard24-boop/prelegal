from app.documents import DOCUMENT_REGISTRY
from app.documents.catalog_data import build_catalog_listing, catalog_id_for_filename, load_catalog


def test_every_catalog_entry_maps_to_a_registered_document():
    for entry in load_catalog():
        doc_id = catalog_id_for_filename(entry["filename"])
        assert doc_id in DOCUMENT_REGISTRY, f"{entry['filename']} maps to unregistered id {doc_id}"


def test_registry_ids_match_their_own_definition_id():
    for doc_id, definition in DOCUMENT_REGISTRY.items():
        assert definition.id == doc_id


def test_catalog_listing_includes_every_registered_document_name():
    listing = build_catalog_listing()
    for definition in DOCUMENT_REGISTRY.values():
        assert definition.catalog_name in listing
