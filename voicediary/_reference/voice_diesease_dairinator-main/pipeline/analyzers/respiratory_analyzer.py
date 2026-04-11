"""
Stage 4 — Respiratory Analyzer  (Asthma, COPD)

Key biomarkers:
  • HNR (breathiness — low HNR = breathy voice)
  • Short phrase length (can't sustain long utterances)
  • High shimmer (unstable amplitude from airflow issues)
  • High phrase count with short mean length = gasping pattern
"""

from __future__ import annotations
from typing import Dict, List, Optional

from ..data_classes import DiseaseReport, VocalFeatures
from .base_analyzer import BaseAnalyzer


class RespiratoryAnalyzer(BaseAnalyzer):
    DISEASE_NAME = "respiratory"

    # ── Thresholds ───────────────────────────────
    HNR_LOW_DB = 10.0               # below → breathy
    PHRASE_LENGTH_SHORT_SEC = 1.0    # short breath support
    SHIMMER_HIGH_PCT = 6.0
    PHRASE_COUNT_HIGH = 8            # many short phrases → gasping

    def analyze(
        self,
        features: VocalFeatures,
        history: Optional[List[Dict]] = None,
    ) -> DiseaseReport:
        history = history or []
        risk = 0.0
        factors: List[str] = []

        # ── 1. Breathiness (HNR) ─────────────────
        if 0 < features.hnr_db < self.HNR_LOW_DB:
            contribution = min(30.0, (self.HNR_LOW_DB - features.hnr_db) * 3)
            risk += contribution
            factors.append(
                f"Low HNR ({features.hnr_db:.1f} dB) — breathy voice"
            )

        # ── 2. Short phrase length ───────────────
        if 0 < features.mean_phrase_length_sec < self.PHRASE_LENGTH_SHORT_SEC:
            contribution = min(25.0, (self.PHRASE_LENGTH_SHORT_SEC - features.mean_phrase_length_sec) * 25)
            risk += contribution
            factors.append(
                f"Short phrase length ({features.mean_phrase_length_sec:.2f}s) — reduced breath support"
            )

        # ── 3. Shimmer ──────────────────────────
        if features.shimmer_percent > self.SHIMMER_HIGH_PCT:
            excess = features.shimmer_percent - self.SHIMMER_HIGH_PCT
            contribution = min(25.0, excess * 5)
            risk += contribution
            factors.append(
                f"Elevated shimmer ({features.shimmer_percent:.2f}%) — airflow instability"
            )

        # ── 4. Gasping pattern (many short phrases)
        if (features.phrase_count > self.PHRASE_COUNT_HIGH
                and features.mean_phrase_length_sec < self.PHRASE_LENGTH_SHORT_SEC):
            contribution = min(20.0, (features.phrase_count - self.PHRASE_COUNT_HIGH) * 4)
            risk += contribution
            factors.append(
                f"Gasping pattern ({features.phrase_count} short phrases)"
            )

        risk = min(100.0, risk)

        hist_scores = [
            self._score_from_history(h) for h in history
            if "hnr_db" in h
        ]
        trend = self._compute_trend(risk, hist_scores)

        return DiseaseReport(
            disease_name=self.DISEASE_NAME,
            risk_score=round(risk, 1),
            severity=self._severity_from_score(risk),
            trend=trend,
            contributing_factors=factors,
            detail_message=self._build_message(risk, factors),
        )

    def _score_from_history(self, h: Dict) -> float:
        score = 0.0
        if 0 < h.get("hnr_db", 999) < self.HNR_LOW_DB:
            score += 30
        if 0 < h.get("mean_phrase_length_sec", 999) < self.PHRASE_LENGTH_SHORT_SEC:
            score += 25
        if h.get("shimmer_percent", 0) > self.SHIMMER_HIGH_PCT:
            score += 25
        if h.get("phrase_count", 0) > self.PHRASE_COUNT_HIGH:
            score += 20
        return min(100.0, score)

    @staticmethod
    def _build_message(risk: float, factors: List[str]) -> str:
        if not factors:
            return "Respiratory vocal markers (breathiness, phrase length) are within normal range."
        header = f"Respiratory risk score: {risk:.0f}/100."
        return f"{header} Detected: {'; '.join(factors)}."
