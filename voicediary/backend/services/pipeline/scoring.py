"""
Stage 5 — Risk Scoring

Aggregates per-disease reports into an overall health picture,
detects trends, and optionally flags medication efficacy.
"""

from __future__ import annotations
from typing import Dict, List, Optional

from .data_classes import (
    DiseaseReport,
    ScoredResult,
    Trend,
    VocalFeatures,
)


class RiskScorer:
    """Aggregate disease reports into a scored result with trend analysis."""

    def score(
        self,
        reports: List[DiseaseReport],
        history: Optional[List[Dict]] = None,
        medication_start_index: Optional[int] = None,
    ) -> ScoredResult:
        """
        Args:
            reports:                 DiseaseReports from each analyzer.
            history:                 list of prior feature dicts.
            medication_start_index:  index in history where medication began
                                     (for efficacy detection).
        """
        if not reports:
            return ScoredResult()

        # ── Per-disease scores already filled by analyzers ──
        # Overall health = 100 - weighted mean of risk scores
        weights = {r.disease_name: 1.0 for r in reports}
        total_weight = sum(weights.values())
        weighted_risk = sum(
            r.risk_score * weights.get(r.disease_name, 1.0) for r in reports
        ) / (total_weight or 1.0)

        overall_health = max(0.0, min(100.0, 100.0 - weighted_risk))

        # ── Primary concern ─────────────────────
        worst = max(reports, key=lambda r: r.risk_score)
        primary_concern = worst.disease_name if worst.risk_score > 0 else None

        # ── Medication efficacy ──────────────────
        med_efficacy = self._check_medication_efficacy(
            reports, history, medication_start_index
        )

        return ScoredResult(
            disease_scores=reports,
            overall_health_score=round(overall_health, 1),
            primary_concern=primary_concern,
            medication_efficacy=med_efficacy,
        )

    # ── helpers ──────────────────────────────────
    @staticmethod
    def _check_medication_efficacy(
        current_reports: List[DiseaseReport],
        history: Optional[List[Dict]],
        med_start: Optional[int],
    ) -> Optional[str]:
        """
        Compares average risk before vs. after medication start.
        Returns "improving" / "no_change" / "worsening" / None.
        """
        if not history or med_start is None or med_start < 0:
            return None

        if med_start >= len(history):
            return None

        # Use overall_health_score stored in history dicts
        before = [
            h.get("overall_health_score", 100)
            for h in history[:med_start]
        ]
        after = [
            h.get("overall_health_score", 100)
            for h in history[med_start:]
        ]

        if not before or not after:
            return None

        mean_before = sum(before) / len(before)
        mean_after = sum(after) / len(after)

        delta = mean_after - mean_before  # positive = health improved

        if delta > 5:
            return "improving"
        elif delta < -5:
            return "worsening"
        return "no_change"
