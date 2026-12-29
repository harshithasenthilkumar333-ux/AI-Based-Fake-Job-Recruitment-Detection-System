"""Combines transparent rule checks with the optional synthetic baseline classifier."""

from __future__ import annotations

from typing import List

from .ml_classifier import ClassifierPrediction, SyntheticBaselineClassifier
from .rules import run_rule_checks
from .schemas import AnalyzeResponse, DetectedSignal, ModelInsight, RiskLevel

DISCLAIMER_TEXT = (
    "This result is an automated screening estimate, not a definitive judgment. "
    "Verify the employer and job independently."
)

CONTEXT_REMINDER_TEXT = (
    "Context matters: no single cue (such as remote work, spelling mistakes, brief descriptions, "
    "or a personal email address) proves that a job posting is fraudulent."
)

# Risk category thresholds (inclusive lower bounds)
HIGH_RISK_THRESHOLD = 60
NEEDS_REVIEW_THRESHOLD = 30

# Blend weights when the synthetic baseline classifier is active
RULE_WEIGHT = 0.75
ML_WEIGHT = 0.25


def _categorize(score: int) -> RiskLevel:
    if score >= HIGH_RISK_THRESHOLD:
        return "High risk"
    if score >= NEEDS_REVIEW_THRESHOLD:
        return "Needs review"
    return "Low risk"


def _build_score_explanation(risk_level: RiskLevel, score: int, signals: List[DetectedSignal]) -> str:
    signal_count = len(signals)
    high_count = sum(1 for s in signals if s.severity == "high")

    if risk_level == "Low risk":
        if signal_count == 0:
            return (
                f"Score {score}/100 (Low risk): No common warning signs were detected in this text. "
                "That does not guarantee a posting is legitimate, so still verify the employer independently."
            )
        return (
            f"Score {score}/100 (Low risk): Only minor context cue(s) were noticed ({signal_count} total). "
            "On their own, these details often appear in ordinary job posts—review them calmly in context."
        )

    if risk_level == "Needs review":
        return (
            f"Score {score}/100 (Needs review): {signal_count} cue(s) stood out that warrant closer verification "
            "before you apply or share personal information. Review each note below and confirm the role directly "
            "with the employer."
        )

    return (
        f"Score {score}/100 (High risk): Multiple notable warning patterns appeared together "
        f"({signal_count} total, including {high_count} high-severity). Pause before replying, paying anything, "
        "or sharing sensitive details, and verify the opportunity through independent official channels."
    )


def _build_next_steps(risk_level: RiskLevel, signals: List[DetectedSignal]) -> List[str]:
    signal_ids = {s.id for s in signals}
    steps: List[str] = []

    if "upfront_payment" in signal_ids or "suspicious_task_pattern" in signal_ids:
        steps.append(
            "Do not pay upfront fees, buy gift cards, forward packages, or deposit checks to purchase supplies "
            "before you have independently confirmed the employer and signed a verified contract."
        )

    if "sensitive_info_early" in signal_ids:
        steps.append(
            "Wait to share bank details, government IDs, passwords, or verification codes until a formal written "
            "offer is verified through the company's official HR onboarding portal."
        )

    if "unofficial_messaging" in signal_ids:
        steps.append(
            "Ask to move communication to a verified corporate email address and check the recruiter's name "
            "against the employer's official website or LinkedIn profile."
        )

    if "personal_email_domain" in signal_ids or "inconsistent_contact_or_formatting" in signal_ids:
        steps.append(
            "Verify the recruiter's email domain and look up the company's official domain separately using "
            "a search engine rather than clicking links inside the message."
        )

    if risk_level in ("Needs review", "High risk"):
        steps.append(
            "Visit the company's official careers page directly to check whether this exact job title and "
            "location are publicly listed."
        )
        steps.append(
            "Ask clear questions about the day-to-day responsibilities, hiring manager, and live interview "
            "stages before committing."
        )
    else:
        steps.append(
            "Confirm the listing appears on the company's official careers page and that recruiter emails "
            "match the organization's real domain."
        )
        steps.append(
            "Still keep sensitive information (such as banking or ID documents) private until formal onboarding "
            "after a confirmed offer."
        )

    if risk_level == "High risk":
        steps.append(
            "If you already shared financial information or sent money, contact your bank promptly and consider "
            "reporting the post to the platform where you found it."
        )

    # Deduplicate while preserving order and cap at 6 crisp steps
    unique_steps: List[str] = []
    for step in steps:
        if step not in unique_steps:
            unique_steps.append(step)
    return unique_steps[:6]


class JobPostingAnalyzer:
    """Orchestrates rule-based checks and optional ML pattern scoring."""

    def __init__(self) -> None:
        self.classifier = SyntheticBaselineClassifier()

    def analyze(self, text: str) -> AnalyzeResponse:
        signals, rule_score = run_rule_checks(text)
        try:
            prediction = self.classifier.predict_pattern_score(text)
        except Exception as exc:
            # Always fall back cleanly to transparent rule-based checks if the optional ML model fails.
            prediction = ClassifierPrediction(
                status="rule_based_fallback",
                pattern_score=None,
                synthetic_sample_count=getattr(self.classifier, "sample_count", 0),
                note=f"Optional baseline classifier failed ({type(exc).__name__}); rule-based checks used.",
            )

        if prediction.status == "active_synthetic_baseline" and prediction.pattern_score is not None:
            combined_score = round(RULE_WEIGHT * rule_score + ML_WEIGHT * prediction.pattern_score)
            model_label = "Rules + synthetic baseline classifier"
            model_description = (
                "Combines transparent rule-based checks (75% weight) with a small TF-IDF + Logistic Regression "
                "baseline (25% weight) trained on fictional synthetic postings."
            )
        else:
            combined_score = rule_score
            model_label = "Rule-based screening (fallback mode)"
            model_description = (
                "Uses transparent rule-based checks only because the optional baseline text classifier "
                "is unavailable."
            )

        # Safety guardrails so context and single minor signals are respected:
        high_severity_count = sum(1 for s in signals if s.severity == "high")
        if len(signals) == 0:
            # ML phrasing similarity alone never pushes a clean posting out of Low risk.
            combined_score = min(combined_score, 24)
        elif len(signals) == 1 and signals[0].severity == "low":
            # A single low-severity cue (e.g., personal email or brief description) stays Low risk.
            combined_score = min(combined_score, 28)
        elif len(signals) == 1 and signals[0].severity == "medium":
            # One medium cue alone prompts calm review rather than High risk.
            combined_score = min(max(combined_score, NEEDS_REVIEW_THRESHOLD), 48)
        elif high_severity_count >= 2:
            # Multiple high-severity signals together should not be diluted below High risk.
            combined_score = max(combined_score, 65)

        final_score = max(0, min(100, int(combined_score)))
        risk_level = _categorize(final_score)

        return AnalyzeResponse(
            risk_level=risk_level,
            risk_score=final_score,
            score_explanation=_build_score_explanation(risk_level, final_score, signals),
            context_reminder=CONTEXT_REMINDER_TEXT,
            disclaimer=DISCLAIMER_TEXT,
            signals=signals,
            next_steps=_build_next_steps(risk_level, signals),
            model_insight=ModelInsight(
                status=prediction.status,
                label=model_label,
                description=model_description,
                rule_score=rule_score,
                ml_pattern_score=prediction.pattern_score,
                synthetic_sample_count=prediction.synthetic_sample_count,
                note=prediction.note,
            ),
            analyzed_char_count=len(text),
        )

