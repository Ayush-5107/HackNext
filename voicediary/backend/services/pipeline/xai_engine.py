"""
Stage 6 — Explainable AI Engine

Converts scored disease reports into human-readable explanations
with alert levels and feature contribution rankings.
"""

from __future__ import annotations
from typing import Dict, List, Optional

from .data_classes import (
    AlertLevel,
    DiseaseReport,
    ExplainedResult,
    Explanation,
    ScoredResult,
    Severity,
    VocalFeatures,
)


# ── Friendly names for UI/logs ───────────────────
_DISEASE_LABELS = {
    "depression": "Depression / Mood",
    "neurological": "Neurological (General Tremor)",
    "parkinsons": "Parkinson's Disease",
    "dementia": "Cognitive / Dementia",
    "respiratory": "Respiratory (Asthma / COPD)",
}


class XAIEngine:
    """Generate plain-English explanations for every disease report."""

    def explain(
        self,
        scored: ScoredResult,
        features: VocalFeatures,
        history: Optional[List[Dict]] = None,
    ) -> ExplainedResult:
        history = history or []
        explanations: List[Explanation] = []

        for report in scored.disease_scores:
            explanation = self._explain_one(report, features, history)
            explanations.append(explanation)

        summary = self._build_summary(scored, explanations)

        return ExplainedResult(
            features=features,
            scored=scored,
            explanations=explanations,
            summary_message=summary,
        )

    # ── per-disease ──────────────────────────────
    def _explain_one(
        self,
        report: DiseaseReport,
        features: VocalFeatures,
        history: List[Dict],
    ) -> Explanation:
        label = _DISEASE_LABELS.get(report.disease_name, report.disease_name)
        alert_level = self._alert_from_severity(report.severity)

        # Build message
        parts: List[str] = []
        parts.append(f"[{label}] Risk: {report.risk_score:.0f}/100 ({report.severity.value})")

        if report.trend.value != "insufficient_data":
            parts.append(f"Trend: {report.trend.value}")

        if report.contributing_factors:
            parts.append("Factors: " + "; ".join(report.contributing_factors))

        # Rank top features that contributed
        top_features = self._rank_features(report, features)

        return Explanation(
            disease_name=report.disease_name,
            message=" | ".join(parts),
            alert_level=alert_level,
            top_features=top_features,
        )

    # ── summary across all diseases ──────────────
    @staticmethod
    def _build_summary(scored: ScoredResult, explanations: List[Explanation]) -> str:
        lines: List[str] = []
        lines.append(f"Overall Health Score: {scored.overall_health_score:.0f}/100")

        if scored.primary_concern:
            label = _DISEASE_LABELS.get(scored.primary_concern, scored.primary_concern)
            lines.append(f"Primary concern: {label}")

        if scored.medication_efficacy:
            lines.append(f"Medication effect: {scored.medication_efficacy}")

        # Count alerts
        crits = [e for e in explanations if e.alert_level == AlertLevel.CRITICAL]
        warns = [e for e in explanations if e.alert_level == AlertLevel.WARNING]

        if crits:
            lines.append(f"⚠ {len(crits)} CRITICAL alert(s)")
        if warns:
            lines.append(f"⚡ {len(warns)} WARNING alert(s)")

        if not crits and not warns:
            lines.append("All vocal biomarkers are within normal range.")

        return " | ".join(lines)

    # ── helpers ──────────────────────────────────
    @staticmethod
    def _alert_from_severity(severity: Severity) -> AlertLevel:
        if severity in (Severity.SEVERE,):
            return AlertLevel.CRITICAL
        elif severity in (Severity.MODERATE,):
            return AlertLevel.WARNING
        return AlertLevel.INFO

    @staticmethod
    def _rank_features(report: DiseaseReport, features: VocalFeatures) -> List[str]:
        """Return the feature names that contributed, ranked by mention order."""
        feature_map = {
            "jitter": "jitter_percent",
            "shimmer": "shimmer_percent",
            "pitch variability": "pitch_std_hz",
            "speech rate": "speech_rate",
            "pause": "pause_ratio",
            "energy": "mean_energy_db",
            "hnr": "hnr_db",
            "phrase": "mean_phrase_length_sec",
        }
        ranked = []
        for factor in report.contributing_factors:
            lower = factor.lower()
            for keyword, feat_name in feature_map.items():
                if keyword in lower and feat_name not in ranked:
                    ranked.append(feat_name)
        return ranked
