"""
Stage 4 — Neurological Analyzer  (Parkinson's, Essential Tremor)

Key biomarkers:
  • Jitter (vocal fold tremor)
  • Shimmer (amplitude instability)
  • Speech rate decline (bradykinesia)
  • Hypophonia (reduced loudness / energy)
"""

from __future__ import annotations
from typing import Dict, List, Optional

from ..data_classes import DiseaseReport, VocalFeatures
from .base_analyzer import BaseAnalyzer


class NeurologicalAnalyzer(BaseAnalyzer):
    DISEASE_NAME = "neurological"

    # ── Thresholds ───────────────────────────────
    JITTER_HIGH_PCT = 1.5           # >1.5% is clinically notable
    SHIMMER_HIGH_PCT = 5.0          # >5% is clinically notable
    SPEECH_RATE_LOW = 2.5           # syllables/s
    ENERGY_LOW_DB = -22.0           # hypophonia

    def analyze(
        self,
        features: VocalFeatures,
        history: Optional[List[Dict]] = None,
    ) -> DiseaseReport:
        history = history or []
        risk = 0.0
        factors: List[str] = []

        # ── 1. Jitter (tremor) ───────────────────
        if features.jitter_percent > self.JITTER_HIGH_PCT:
            excess = features.jitter_percent - self.JITTER_HIGH_PCT
            contribution = min(30.0, excess * 10)
            risk += contribution
            factors.append(
                f"Elevated jitter ({features.jitter_percent:.2f}%) — vocal tremor"
            )

        # ── 2. Shimmer (instability) ─────────────
        if features.shimmer_percent > self.SHIMMER_HIGH_PCT:
            excess = features.shimmer_percent - self.SHIMMER_HIGH_PCT
            contribution = min(25.0, excess * 5)
            risk += contribution
            factors.append(
                f"Elevated shimmer ({features.shimmer_percent:.2f}%) — amplitude instability"
            )

        # ── 3. Speech rate ───────────────────────
        if 0 < features.speech_rate < self.SPEECH_RATE_LOW:
            contribution = min(25.0, (self.SPEECH_RATE_LOW - features.speech_rate) * 10)
            risk += contribution
            factors.append(
                f"Slow speech rate ({features.speech_rate:.2f} syl/s) — possible bradykinesia"
            )

        # ── 4. Hypophonia ────────────────────────
        if features.mean_energy_db < self.ENERGY_LOW_DB:
            contribution = min(20.0, abs(features.mean_energy_db - self.ENERGY_LOW_DB))
            risk += contribution
            factors.append(
                f"Low vocal energy ({features.mean_energy_db:.1f} dB) — hypophonia"
            )

        risk = min(100.0, risk)

        # ── Trend ────────────────────────────────
        hist_scores = [
            self._score_from_history(h) for h in history
            if "jitter_percent" in h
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
        if h.get("jitter_percent", 0) > self.JITTER_HIGH_PCT:
            score += 30
        if h.get("shimmer_percent", 0) > self.SHIMMER_HIGH_PCT:
            score += 25
        if 0 < h.get("speech_rate", 999) < self.SPEECH_RATE_LOW:
            score += 25
        if h.get("mean_energy_db", 0) < self.ENERGY_LOW_DB:
            score += 20
        return min(100.0, score)

    @staticmethod
    def _build_message(risk: float, factors: List[str]) -> str:
        if not factors:
            return "Neurological vocal markers (tremor, instability) are within normal range."
        header = f"Neurological risk score: {risk:.0f}/100."
        return f"{header} Detected: {'; '.join(factors)}."
