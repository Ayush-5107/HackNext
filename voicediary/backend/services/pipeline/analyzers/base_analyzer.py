"""
Stage 4 — Base Analyzer (Abstract)

All disease-specific analyzers inherit from this class.
"""

from __future__ import annotations
from abc import ABC, abstractmethod
from typing import Dict, List, Optional

from ..data_classes import DiseaseReport, Severity, Trend, VocalFeatures


class BaseAnalyzer(ABC):
    """Abstract base for disease-specific vocal biomarker analyzers."""

    # Each subclass MUST set this
    DISEASE_NAME: str = ""

    @abstractmethod
    def analyze(
        self,
        features: VocalFeatures,
        history: Optional[List[Dict]] = None,
    ) -> DiseaseReport:
        """
        Analyze vocal features for this disease.

        Args:
            features:  current recording's VocalFeatures
            history:   list of prior feature dicts (oldest → newest)
                       so the analyzer can detect trends.

        Returns:
            DiseaseReport with risk_score, severity, trend, etc.
        """
        ...

    # ── shared helpers ───────────────────────────
    @staticmethod
    def _severity_from_score(score: float) -> Severity:
        if score < 25:
            return Severity.NORMAL
        elif score < 50:
            return Severity.MILD
        elif score < 75:
            return Severity.MODERATE
        else:
            return Severity.SEVERE

    @staticmethod
    def _compute_trend(
        current_score: float,
        history_scores: List[float],
        window: int = 3,
        threshold: float = 10.0,
    ) -> Trend:
        """Compare current score to the mean of the last *window* scores."""
        if len(history_scores) < window:
            return Trend.INSUFFICIENT_DATA

        recent_mean = sum(history_scores[-window:]) / window
        delta = current_score - recent_mean

        if delta > threshold:
            return Trend.WORSENING
        elif delta < -threshold:
            return Trend.IMPROVING
        return Trend.STABLE

    @staticmethod
    def _pct_change(current: float, baseline: float) -> float:
        """Percentage change from baseline — positive = increase."""
        if abs(baseline) < 1e-9:
            return 0.0
        return ((current - baseline) / baseline) * 100.0
