"""Optional scikit-learn baseline classifier trained on SYNTHETIC demo data.

Important guardrails:
- Uses TF-IDF + LogisticRegression trained purely on local synthetic examples at startup.
- If scikit-learn is unavailable or training fails (e.g., too few examples or single class),
  the classifier gracefully disables itself and the analyzer falls back to rule-based checks.
- The internal decision output is scaled to a 0-100 "pattern similarity index" for blending
  with rule signals — it is NEVER reported as a verified probability of fraud.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Optional

from .schemas import ModelStatus
from .synthetic_data import SYNTHETIC_TRAINING_DATA

MIN_SAMPLES_REQUIRED = 10


@dataclass(frozen=True)
class ClassifierPrediction:
    status: ModelStatus
    pattern_score: Optional[int]  # 0-100 relative pattern similarity, NOT a fraud probability
    synthetic_sample_count: int
    note: str


class SyntheticBaselineClassifier:
    """Lightweight TF-IDF + Logistic Regression text-pattern baseline."""

    def __init__(self) -> None:
        self.status: ModelStatus = "rule_based_fallback"
        self.sample_count: int = 0
        self.unavailable_reason: str = "Baseline text classifier has not been initialized."
        self._pipeline = None
        self._train()

    def _train(self) -> None:
        dataset = SYNTHETIC_TRAINING_DATA
        self.sample_count = len(dataset)

        if self.sample_count < MIN_SAMPLES_REQUIRED:
            self.status = "rule_based_fallback"
            self.unavailable_reason = (
                f"Synthetic dataset has fewer than {MIN_SAMPLES_REQUIRED} examples; "
                "using transparent rule-based checks only."
            )
            return

        texts = [item[0] for item in dataset]
        labels = [item[1] for item in dataset]
        if len(set(labels)) < 2:
            self.status = "rule_based_fallback"
            self.unavailable_reason = (
                "Synthetic dataset requires at least two classes; using rule-based checks only."
            )
            return

        try:
            from sklearn.feature_extraction.text import TfidfVectorizer
            from sklearn.linear_model import LogisticRegression
            from sklearn.pipeline import Pipeline

            pipeline = Pipeline(
                [
                    (
                        "tfidf",
                        TfidfVectorizer(
                            lowercase=True,
                            ngram_range=(1, 2),
                            min_df=1,
                            max_features=1200,
                            stop_words="english",
                        ),
                    ),
                    (
                        "clf",
                        LogisticRegression(
                            C=1.0,
                            max_iter=500,
                            class_weight="balanced",
                            random_state=42,
                        ),
                    ),
                ]
            )
            pipeline.fit(texts, labels)
            self._pipeline = pipeline
            self.status = "active_synthetic_baseline"
            self.unavailable_reason = ""
        except Exception as exc:  # pragma: no cover - defensive fallback for missing deps
            self._pipeline = None
            self.status = "rule_based_fallback"
            self.unavailable_reason = (
                f"Baseline classifier unavailable ({type(exc).__name__}); using rule-based checks only."
            )

    def predict_pattern_score(self, text: str) -> ClassifierPrediction:
        """Return a 0-100 synthetic text-pattern index (NOT a verified chance of fraud)."""
        if self._pipeline is None or self.status != "active_synthetic_baseline":
            return ClassifierPrediction(
                status="rule_based_fallback",
                pattern_score=None,
                synthetic_sample_count=self.sample_count,
                note=self.unavailable_reason,
            )

        try:
            # We intentionally convert this to a rough 0-100 pattern score for blending with rules,
            # and explicitly warn that it is NOT a calibrated probability of fraud.
            raw = float(self._pipeline.predict_proba([text])[0][1])
            pattern_score = max(0, min(100, round(raw * 100)))
            return ClassifierPrediction(
                status="active_synthetic_baseline",
                pattern_score=pattern_score,
                synthetic_sample_count=self.sample_count,
                note=(
                    f"Blended with a TF-IDF + Logistic Regression baseline trained on {self.sample_count} "
                    "fictional synthetic examples. This score reflects phrasing similarity only — "
                    "it is NOT a verified probability of fraud."
                ),
            )
        except Exception as exc:  # pragma: no cover - defensive runtime fallback
            return ClassifierPrediction(
                status="rule_based_fallback",
                pattern_score=None,
                synthetic_sample_count=self.sample_count,
                note=f"Classifier prediction skipped ({type(exc).__name__}); rule-based checks used.",
            )

