"""Pydantic schemas for JobShield AI API requests and responses."""

from __future__ import annotations

from typing import List, Literal, Optional
from pydantic import BaseModel, Field, field_validator

MIN_POSTING_LENGTH = 30
MAX_POSTING_LENGTH = 20000

RiskLevel = Literal["Low risk", "Needs review", "High risk"]
SeverityLevel = Literal["low", "medium", "high"]
ModelStatus = Literal["active_synthetic_baseline", "rule_based_fallback"]


class AnalyzeRequest(BaseModel):
    """Incoming job posting text to screen."""

    text: str = Field(
        ...,
        description="Full text of the job posting pasted by the user.",
    )

    @field_validator("text")
    @classmethod
    def validate_posting_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Please paste a job posting before running an analysis.")
        if len(cleaned) < MIN_POSTING_LENGTH:
            raise ValueError(
                f"This text is too short to screen reliably. Please paste at least {MIN_POSTING_LENGTH} characters "
                "(for example, the role title, responsibilities, and how to apply)."
            )
        if len(cleaned) > MAX_POSTING_LENGTH:
            raise ValueError(
                f"This text exceeds the {MAX_POSTING_LENGTH:,}-character limit. Please shorten the posting and try again."
            )
        return cleaned


class DetectedSignal(BaseModel):
    """A single transparent, explainable warning or review cue."""

    id: str
    title: str
    category: str
    severity: SeverityLevel
    score_impact: int = Field(ge=0, le=100)
    explanation: str
    context_note: str
    evidence: List[str] = Field(default_factory=list)


class ModelInsight(BaseModel):
    """Metadata describing how the rule checks and optional baseline classifier contributed."""

    status: ModelStatus
    label: str
    description: str
    rule_score: int = Field(ge=0, le=100)
    ml_pattern_score: Optional[int] = Field(default=None, ge=0, le=100)
    synthetic_sample_count: int = 0
    note: str


class AnalyzeResponse(BaseModel):
    """Structured screening assessment returned by POST /api/analyze."""

    risk_level: RiskLevel
    risk_score: int = Field(ge=0, le=100)
    score_explanation: str
    context_reminder: str
    disclaimer: str
    signals: List[DetectedSignal]
    next_steps: List[str]
    model_insight: ModelInsight
    analyzed_char_count: int


class HealthResponse(BaseModel):
    """Health check payload returned by GET /api/health."""

    status: Literal["ok"]
    service: str
    ml_status: ModelStatus
    synthetic_sample_count: int
    version: str

