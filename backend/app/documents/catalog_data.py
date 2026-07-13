import json
from pathlib import Path

_APP_DIR = Path(__file__).resolve().parents[1]

# Locally, backend/app/documents sits three levels under the repo root, where
# catalog.json lives (see CLAUDE.md). In the container image only backend/app
# is copied to /app/app, with catalog.json copied alongside it as /app/catalog.json
# (see Dockerfile) -- one level up from the app package instead of three.
_CANDIDATE_PATHS = [_APP_DIR.parents[1] / "catalog.json", _APP_DIR.parent / "catalog.json"]
CATALOG_PATH = next((path for path in _CANDIDATE_PATHS if path.is_file()), _CANDIDATE_PATHS[0])

# Maps a catalog.json "filename" (without extension) to the registry document
# id we actually generate. The NDA cover page is not a standalone product --
# it's the fillable half of the Mutual NDA we already produce as one document.
_FILENAME_STEM_TO_ID = {
    "Mutual-NDA": "Mutual-NDA",
    "Mutual-NDA-coverpage": "Mutual-NDA",
}


def _filename_stem(filename: str) -> str:
    return filename[: -len(".md")] if filename.endswith(".md") else filename


def load_catalog() -> list[dict]:
    return json.loads(CATALOG_PATH.read_text(encoding="utf-8"))


def catalog_id_for_filename(filename: str) -> str:
    stem = _filename_stem(filename)
    return _FILENAME_STEM_TO_ID.get(stem, stem)


def build_catalog_listing() -> str:
    """One line per distinct registry document id, for the classification prompt."""
    seen: set[str] = set()
    lines: list[str] = []
    for entry in load_catalog():
        doc_id = catalog_id_for_filename(entry["filename"])
        if doc_id in seen:
            continue
        seen.add(doc_id)
        lines.append(f'- id "{doc_id}": {entry["name"]} — {entry["description"]}')
    return "\n".join(lines)
