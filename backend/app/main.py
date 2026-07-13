from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv

# In Docker, --env-file .env already injects OPENROUTER_API_KEY/JWT_SECRET_KEY
# into the process; this load_dotenv call is what makes local `uv run
# uvicorn` (run outside a container, no --env-file) pick up the repo-root
# .env too. Must run before any app.* import, since app.auth reads
# JWT_SECRET_KEY from the environment.
load_dotenv(Path(__file__).resolve().parent.parent.parent / ".env")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.auth import get_jwt_secret
from app.auth import router as auth_router
from app.chat import router as chat_router
from app.db import init_db
from app.documents_routes import router as documents_router

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"


@asynccontextmanager
async def lifespan(app: FastAPI):
    get_jwt_secret()  # fail fast at startup if JWT_SECRET_KEY is missing
    init_db()
    yield


app = FastAPI(title="Prelegal API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(chat_router)
app.include_router(documents_router)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


if STATIC_DIR.is_dir():
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")
