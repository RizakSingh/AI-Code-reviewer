import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app.config import get_settings
from app.database import engine
from app.routers import auth_router, webhook_router, review_router

settings = get_settings()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="AI Code Review Assistant",
    description="Automatically reviews GitHub pull requests using an LLM.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.client_url],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception(f"Unhandled error on {request.url.path}: {exc}")
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})


def _database_ok() -> bool:
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return True
    except Exception as exc:
        logger.error(f"Health check: database unreachable: {exc}")
        return False


@app.api_route("/health", methods=["GET", "HEAD"])
def health():
    # Liveness only: 200 while the process is up, with no database call, so a
    # host's deploy health check (e.g. Render's) doesn't fail a deploy while the
    # database is down or slow. /health/db reports the database.
    return {"status": "ok"}


@app.api_route("/health/db", methods=["GET", "HEAD"])
def health_db():
    # Readiness: 503 when the database is unreachable. Point uptime monitors
    # here so a real outage (e.g. an expired free-tier Postgres) is reported.
    if not _database_ok():
        return JSONResponse(status_code=503, content={"status": "error", "database": "down"})
    return {"status": "ok", "database": "up"}


app.include_router(auth_router.router)
app.include_router(webhook_router.router)
app.include_router(review_router.router)
