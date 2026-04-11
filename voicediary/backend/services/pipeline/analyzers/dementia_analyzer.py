"""
Stage 4 — Dementia / Cognitive Decline Analyzer

Key biomarkers:
  • Speech rate decline (word-finding difficulty)
  • Pause ratio increase (hesitation)
  • Pause duration increase
  • Reduced pitch variability (flat affect)
"""

from __future__ import annotations
from typing import Dict, List, Optional

from ..data_classes import DiseaseReport, VocalFeatures
from .base_analyzer import BaseAnalyzer


class DementiaAnalyzer(BaseAnalyzer):
    DISEASE_NAME = "dementia"

    # ── Thresholds ───────────────────────────────
    SPEECH_RATE_LOW = 2.0
    PAUSE_RATIO_HIGH = 0.50         # half the recording is silence
    PAUSE_DURATION_HIGH_SEC = 3.0   # total pause > 3 s in a short clip
    PITCH_STD_LOW_HZ = 12.0

    def analyze(
        self,
        features: VocalFeatures,
        history: Optional[List[Dict]] = None,
    ) -> DiseaseReport:
        history = history or []
        risk = 0.0
        factors: List[str] = []

        # ── 1. Speech rate ───────────────────────
        if 0 < features.speech_rate < self.SPEECH_RATE_LOW:
            contribution = min(30.0, (self.SPEECH_RATE_LOW - features.speech_rate) * 15)
            risk += contribution
            factors.append(
                f"Very slow speech rate ({features.speech_rate:.2f} syl/s) — word-finding difficulty"
            )

        # ── 2. Pause ratio ───────────────────────
        if features.pause_ratio > self.PAUSE_RATIO_HIGH:
            contribution = min(30.0, (features.pause_ratio - self.PAUSE_RATIO_HIGH) * 100)
            risk += contribution
            factors.append(
                f"Excessive hesitation (pause ratio {features.pause_ratio:.0%})"
            )

        # ── 3. Absolute pause duration ───────────
        if features.pause_duration_sec > self.PAUSE_DURATION_HIGH_SEC:
            contribution = min(20.0, (features.pause_duration_sec - self.PAUSE_DURATION_HIGH_SEC) * 5)
            risk += contribution
            factors.append(
                f"Long total pauses ({features.pause_duration_sec:.1f}s)"
            )

        # ── 4. Flat affect / pitch variety ───────
        if features.pitch_std_hz < self.PITCH_STD_LOW_HZ and features.mean_pitch_hz > 0:
            contribution = min(20.0, (self.PITCH_STD_LOW_HZ - features.pitch_std_hz) * 1.5)
            risk += contribution
            factors.append(
                f"Reduced pitch variability ({features.pitch_std_hz:.1f} Hz)"
            )

        risk = min(100.0, risk)

        hist_scores = [
            self._score_from_history(h) for h in history
            if "speech_rate" in h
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
        if 0 < h.get("speech_rate", 999) < self.SPEECH_RATE_LOW:
            score += 30
        if h.get("pause_ratio", 0) > self.PAUSE_RATIO_HIGH:
            score += 30
        if h.get("pause_duration_sec", 0) > self.PAUSE_DURATION_HIGH_SEC:
            score += 20
        if h.get("pitch_std_hz", 999) < self.PITCH_STD_LOW_HZ:
            score += 20
        return min(100.0, score)

    @staticmethod
    def _build_message(risk: float, factors: List[str]) -> str:
        if not factors:
            return "Cognitive vocal markers (hesitation, speech rate) are within normal range."
        header = f"Cognitive/dementia risk score: {risk:.0f}/100."
        return f"{header} Detected: {'; '.join(factors)}."
