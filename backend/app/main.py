"""FastAPI application entry point for JobShield AI.

Privacy note:
- Submitted job-posting text is processed strictly in memory and is NOT logged or stored on the server.
"""

from __future__ import annotations

import logging
import os
from typing import List

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .analyzer import JobPostingAnalyzer
from .schemas import AnalyzeRequest, AnalyzeResponse, HealthResponse

logger = logging.getLogger("jobshield_ai")

APP_VERSION = "1.0.0-prototype"

# Default local development origins; overridable via comma-separated CORS_ORIGINS env var.
DEFAULT_CORS_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]


def _load_cors_origins() -> List[str]:
    raw = os.getenv("CORS_ORIGINS", "").strip()
    if not raw:
        return DEFAULT_CORS_ORIGINS
    origins = [origin.strip() for origin in raw.split(",") if origin.strip()]
    return origins or DEFAULT_CORS_ORIGINS


app = FastAPI(
    title="JobShield AI API",
    description=(
        "Educational prototype API that screens pasted job postings using transparent rule-based "
        "checks and an optional baseline text classifier trained on synthetic demo data."
    ),
    version=APP_VERSION,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_load_cors_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)

analyzer = JobPostingAnalyzer()


@app.exception_handler(RequestValidationError)
async def friendly_validation_error_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
    """Return clean, human-readable validation messages without echoing submitted job text."""
    messages: List[str] = []
    for err in exc.errors():
        raw_msg = str(err.get("msg", "Invalid request input."))
        # Strip Pydantic's "Value error, " prefix for cleaner UX.
        cleaned = raw_msg.removeprefix("Value error, ").strip()
        messages.append(cleaned)
    detail = " ".join(messages) if messages else "Please check your input and try again."
    return JSONResponse(status_code=422, content={"detail": detail})


@app.get("/api/health", response_model=HealthResponse, tags=["system"])
async def health_check() -> HealthResponse:
    """Return service status and whether the optional synthetic baseline classifier is active."""
    return HealthResponse(
        status="ok",
        service="JobShield AI",
        ml_status=analyzer.classifier.status,
        synthetic_sample_count=analyzer.classifier.sample_count,
        version=APP_VERSION,
    )


@app.post("/api/analyze", response_model=AnalyzeResponse, tags=["analysis"])
async def analyze_job_posting(payload: AnalyzeRequest) -> AnalyzeResponse:
    """Analyze pasted job-posting text in memory without logging or persisting it."""
    try:
        return analyzer.analyze(payload.text)
    except Exception as exc:
        # Log exception type and traceback for debugging WITHOUT logging user-submitted job text.
        logger.exception("Analysis failed with unexpected %s", type(exc).__name__)
        raise HTTPException(
            status_code=500,
            detail=f"Unable to complete the analysis ({type(exc).__name__}). Check backend logs for details.",
        ) from None

