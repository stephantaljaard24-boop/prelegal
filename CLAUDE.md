# Prelegal Project

## Overview

This is a SaaS product to allow users to draft legal agreements based on templates in the templates directory.
The user can carry out AI chat in order to establish what document they want and how to fill in the fields.
The available documents are covered in the catalog.json file in the project root, included here:

@catalog.json

The technical foundation (PL-4) is in place: a containerized FastAPI backend serving a statically-exported Next.js frontend, with a SQLite users table and placeholder signup/signin. An AI chat now drives document drafting for all 11 document types in the catalog (PL-5, PL-6). Real persisted auth is not yet built (see Implementation Status below).

## Development process

When instructed to build a feature:
1. Use your Atlassian tools to read the feature instructions from Jira
2. Develop the feature - do not skip any step from the feature-dev 7 step process
3. Thoroughly test the feature with unit tests and integration tests and fix any issues
4. Submit a PR using your github tools

## AI design

When writing code to make calls to LLMs, use your Cerebras skill to use LiteLLM via OpenRouter to the `openrouter/openai/gpt-oss-120b` model with Cerebras as the inference provider. You should use Structured Outputs so that you can interpret the results and populate fields in the legal document.

There is an OPENROUTER_API_KEY in the .env file in the project root.

## Technical design

The entire project should be packaged into a container (built with Podman; the `Dockerfile` is Podman/Docker-compatible, but project scripts invoke `podman`).  
The backend should be in backend/ and be a uv project, using FastAPI.  
The frontend should be in frontend/  
The database should use SQLLite and be created from scratch each time the container is brought up, allowing for a users table with sign up and sign in.  
Consider statically building the frontend and serving it via FastAPI, if that will work.  
There should be scripts in scripts/ for:  
```bash
# Mac
scripts/start-mac.sh    # Start
scripts/stop-mac.sh     # Stop

# Linux
scripts/start-linux.sh
scripts/stop-linux.sh

# Windows
scripts/start-windows.ps1
scripts/stop-windows.ps1
```
Backend available at http://localhost:8000

## Color Scheme
- Accent Yellow: `#ecad0a`
- Blue Primary: `#209dd7`
- Purple Secondary: `#753991` (submit buttons)
- Dark Navy: `#032147` (headings)
- Gray Text: `#888888`

## Implementation Status

### Completed (PL-4)
- Multi-stage container build via Podman (Node frontend build -> Python/uv backend runtime); `Dockerfile` also works with `docker build` if preferred
- FastAPI backend with SQLite (fresh DB, recreated on every app startup — no volume, no persistence across restarts)
- Next.js static export (`output: 'export'`, `trailingSlash: true`) served by FastAPI at localhost:8000
- Placeholder auth: signed HttpOnly session cookie (not JWT — see below), bcrypt password hashing, users table (id, email, password_hash, created_at)
- Mutual NDA creator page gated behind sign-in; PDF-via-print behavior unchanged
- Start/stop scripts for Mac, Linux, Windows (`scripts/`)

**Note on auth:** PL-4's signup/signin/signout/me endpoints are intentionally minimal (signed cookie, no JWT, no document persistence) to prove the foundation end-to-end. A later ticket is expected to upgrade this to real JWT auth and add document persistence — do not assume that work is done until it has its own ticket and status entry here.

### Completed (PL-5)
- Replaced the Mutual NDA form with a freeform AI chat (`NdaChat`): the assistant asks about the NDA fields conversationally, and the live preview updates as fields are confirmed
- Backend `/api/chat/message` endpoint (gated by the existing session cookie) makes two Cerebras/gpt-oss-120b calls per turn via LiteLLM/OpenRouter — one for the conversational reply, one Structured Outputs call to extract the current best-known field values from the transcript
- Stateless design: the frontend holds the full message history in React state and resends it each turn; nothing chat-related is persisted server-side, consistent with the fresh-DB-per-boot design
- `nda-form.tsx`/`party-fields.tsx` and their tests removed (superseded by the chat flow)

### Completed (PL-6)
- Generalized the single-document NDA chat into a document-agnostic flow covering all 11 registry document types derived from the 12 catalog entries (the NDA Cover Page catalog entry is the fillable half of the Mutual NDA, not a standalone product, so it maps to the same document as the Mutual NDA entry)
- Backend `app/documents/` holds one module per document type (Pydantic extraction schema + chat/extraction system prompts + `DocumentDefinition`), registered in `app/documents/__init__.py`'s `DOCUMENT_REGISTRY`; `app/documents/classification.py` builds a classification prompt from `catalog.json` at import time
- `/api/chat/message` now accepts an optional `documentType`. When absent, a Structured Outputs classification call picks a `documentId` from the catalog, or returns `documentId: null` with a conversational `reply` — either asking a clarifying question or, if the user asked for something outside the catalog, explaining that and suggesting the closest supported document by name. Once a document type is known (from this call or echoed back by the frontend), the existing two-call reply/extraction flow runs against that document's prompts and schema
- Frontend `lib/documents/` mirrors the same per-document shape (form values interface, defaults, field merge, markdown builder) plus a `registry.ts` the chat/page components dispatch through generically; `nda-chat.tsx`/`nda-preview.tsx`/`nda-types.ts`/`build-nda-document.ts` were folded into this structure (`document-chat.tsx`, `document-preview.tsx`, `documents/mutual-nda.ts`)
- Only the Mutual NDA has a real fillable Cover Page in `templates/`; the other 10 document types render a generic label/value summary page (`documents/generic-cover-page.ts`) since no bespoke Cover Page/Order Form/Key Terms design exists in the repo for them yet
- Addenda that presuppose a base agreement (SLA, AI Addendum) are drafted as standalone documents for now — no cross-document bundling
- `catalog.json` is now also copied into the container image (`Dockerfile`) so `app/documents/catalog_data.py` can find it at runtime; it resolves the file from either the repo root (local `uv run`) or `/app` (inside the container), whichever exists
- Start scripts (`scripts/start-*`) build with `podman build --pull=newer` so a stale locally-cached base image (Python/Node/uv) doesn't silently outlive newer upstream versions

### Not yet built
- Bespoke (non-generic) summary pages for documents whose real-world Cover Page/Order Form has structure a flat label/value list can't capture well (e.g. DPA's annexes, CSA/SLA's credit tables)
- Bundling an addendum (SLA, AI Addendum, DPA) together with its base agreement in one session
- JWT-based auth and document persistence (PL-7 territory)

### Current API Endpoints
- `POST /api/auth/signup` - Create new user account, sets session cookie
- `POST /api/auth/signin` - Sign in with email/password, sets session cookie
- `POST /api/auth/signout` - Clear session cookie
- `GET /api/auth/me` - Get current signed-in user
- `POST /api/chat/message` - Send the full chat transcript and (once known) the `documentType`; get back the assistant's reply, the resolved `documentType`, and extracted field values for that document (requires sign-in)
- `GET /api/health` - Health check
