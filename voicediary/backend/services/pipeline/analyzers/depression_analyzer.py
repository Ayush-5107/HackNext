"""
Stage 4 — Depression Analyzer

Key biomarkers:
  • Pitch variability (monotone = lower std of F0)
  • Speech rate (slowing)
  • Pause ratio (increasing)
  • Energy / loudness (decreasing)
"""

from __future__ import annotations
from typing import Dict, List, Optional

from ..data_classes import DiseaseReport, VocalFeatures
from .base_analyzer import BaseAnalyzer


class DepressionAnalyzer(BaseAnalyzer):
    DISEASE_NAME = "depression"

    # ── Clinical thresholds (tunable) ────────────
    PITCH_STD_LOW_HZ = 15.0        # below this → monotone concern
    SPEECH_RATE_LOW = 2.0           # syllables/s, below → slowing
    PAUSE_RATIO_HIGH = 0.45         # above → excessive pausing
    ENERGY_LOW_DB = -25.0           # below → very quiet

    def analyze(
        self,
        features: VocalFeatures,
        history: Optional[List[Dict]] = None,
    ) -> DiseaseReport:
        history = history or []
        risk = 0.0
        factors: List[str] = []

        # ── 1. Pitch variability ─────────────────
        if features.pitch_std_hz < self.PITCH_STD_LOW_HZ and features.mean_pitch_hz > 0:
            contribution = min(30.0, (self.PITCH_STD_LOW_HZ - features.pitch_std_hz) * 2)
            risk += contribution
            factors.append(
                f"Low pitch variability ({features.pitch_std_hz:.1f} Hz std) — monotone pattern"
            )

        # ── 2. Speech rate ───────────────────────
        if 0 < features.speech_rate < self.SPEECH_RATE_LOW:
            contribution = min(25.0, (self.SPEECH_RATE_LOW - features.speech_rate) * 12)
            risk += contribution
            factors.append(
                f"Slow speech rate ({features.speech_rate:.2f} syl/s)"
            )

        # ── 3. Pause ratio ───────────────────────
        if features.pause_ratio > self.PAUSE_RATIO_HIGH:
            contribution = min(25.0, (features.pause_ratio - self.PAUSE_RATIO_HIGH) * 100)
            risk += contribution
            factors.append(
                f"High pause ratio ({features.pause_ratio:.0%} of recording is silence)"
            )

        # ── 4. Energy ────────────────────────────
        if features.mean_energy_db < self.ENERGY_LOW_DB:
            contribution = min(20.0, abs(features.mean_energy_db - self.ENERGY_LOW_DB))
            risk += contribution
            factors.append(
                f"Low vocal energy ({features.mean_energy_db:.1f} dB)"
            )

        risk = min(100.0, risk)

        # ── Trend ────────────────────────────────
        hist_scores = [
            self._score_from_history(h) for h in history
            if "pitch_std_hz" in h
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

    # ── helpers ──────────────────────────────────
    def _score_from_history(self, h: Dict) -> float:
        """Re-score a historical feature dict (lightweight)."""
        score = 0.0
        if h.get("pitch_std_hz", 999) < self.PITCH_STD_LOW_HZ:
            score += 25
        if 0 < h.get("speech_rate", 999) < self.SPEECH_RATE_LOW:
            score += 25
        if h.get("pause_ratio", 0) > self.PAUSE_RATIO_HIGH:
            score += 25
        if h.get("mean_energy_db", 0) < self.ENERGY_LOW_DB:
            score += 20
        return min(100.0, score)

    @staticmethod
    def _build_message(risk: float, factors: List[str]) -> str:
        if not factors:
            return "Depression vocal indicators are within normal range."
        header = f"Depression risk score: {risk:.0f}/100."
        return f"{header} Detected: {'; '.join(factors)}."
