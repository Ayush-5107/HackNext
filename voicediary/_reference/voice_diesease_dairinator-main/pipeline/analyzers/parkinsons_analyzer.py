"""
Stage 4 — Parkinson's Disease Analyzer

Parkinson's-specific vocal biomarkers (more targeted than general neurological):
  • Jitter & Shimmer (vocal fold rigidity / tremor)
  • Monopitch (reduced F0 range — rigid laryngeal muscles)
  • Monoloudness (narrow energy range — hypophonia)
  • Speech rate decline (bradykinesia → articulatory slowdown)
  • Increased pause ratio (festination / freezing episodes)
  • HNR decline (breathy, rough voice quality)
"""

from __future__ import annotations
from typing import Dict, List, Optional

from ..data_classes import DiseaseReport, VocalFeatures
from .base_analyzer import BaseAnalyzer


class ParkinsonsAnalyzer(BaseAnalyzer):
    DISEASE_NAME = "parkinsons"

    # ── Clinical thresholds (based on literature) ─
    JITTER_HIGH_PCT = 1.2           # Parkinson's threshold lower than general neuro
    SHIMMER_HIGH_PCT = 4.0          # tighter threshold for PD
    PITCH_STD_LOW_HZ = 15.0         # monopitch — rigid larynx
    ENERGY_LOW_DB = -22.0           # hypophonia
    ENERGY_RANGE_LOW_DB = 5.0       # monoloudness — narrow dynamic range
    SPEECH_RATE_LOW = 2.8           # bradykinesia
    PAUSE_RATIO_HIGH = 0.40         # freezing / hesitation
    HNR_LOW_DB = 12.0               # rough / breathy voice

    def analyze(
        self,
        features: VocalFeatures,
        history: Optional[List[Dict]] = None,
    ) -> DiseaseReport:
        history = history or []
        risk = 0.0
        factors: List[str] = []

        # ── 1. Jitter — vocal fold tremor / rigidity ─
        if features.jitter_percent > self.JITTER_HIGH_PCT:
            excess = features.jitter_percent - self.JITTER_HIGH_PCT
            contribution = min(20.0, excess * 8)
            risk += contribution
            factors.append(
                f"Elevated jitter ({features.jitter_percent:.2f}%) — vocal fold rigidity/tremor"
            )

        # ── 2. Shimmer — amplitude perturbation ──
        if features.shimmer_percent > self.SHIMMER_HIGH_PCT:
            excess = features.shimmer_percent - self.SHIMMER_HIGH_PCT
            contribution = min(15.0, excess * 4)
            risk += contribution
            factors.append(
                f"Elevated shimmer ({features.shimmer_percent:.2f}%) — amplitude instability"
            )

        # ── 3. Monopitch — reduced F0 variability ─
        if features.pitch_std_hz < self.PITCH_STD_LOW_HZ and features.mean_pitch_hz > 0:
            contribution = min(15.0, (self.PITCH_STD_LOW_HZ - features.pitch_std_hz) * 1.5)
            risk += contribution
            factors.append(
                f"Monopitch ({features.pitch_std_hz:.1f} Hz std) — laryngeal rigidity"
            )

        # ── 4. Hypophonia — low overall energy ───
        if features.mean_energy_db < self.ENERGY_LOW_DB:
            contribution = min(15.0, abs(features.mean_energy_db - self.ENERGY_LOW_DB) * 1.2)
            risk += contribution
            factors.append(
                f"Hypophonia ({features.mean_energy_db:.1f} dB) — reduced vocal loudness"
            )

        # ── 5. Speech rate — bradykinesia ────────
        if 0 < features.speech_rate < self.SPEECH_RATE_LOW:
            contribution = min(15.0, (self.SPEECH_RATE_LOW - features.speech_rate) * 6)
            risk += contribution
            factors.append(
                f"Slow speech ({features.speech_rate:.2f} syl/s) — articulatory bradykinesia"
            )

        # ── 6. Pause ratio — freezing / festination ─
        if features.pause_ratio > self.PAUSE_RATIO_HIGH:
            contribution = min(10.0, (features.pause_ratio - self.PAUSE_RATIO_HIGH) * 50)
            risk += contribution
            factors.append(
                f"Elevated pauses ({features.pause_ratio:.0%}) — possible speech freezing"
            )

        # ── 7. HNR — rough / breathy voice ──────
        if 0 < features.hnr_db < self.HNR_LOW_DB:
            contribution = min(10.0, (self.HNR_LOW_DB - features.hnr_db) * 1.5)
            risk += contribution
            factors.append(
                f"Low HNR ({features.hnr_db:.1f} dB) — rough/breathy voice quality"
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

    # ── helpers ──────────────────────────────────
    def _score_from_history(self, h: Dict) -> float:
        score = 0.0
        if h.get("jitter_percent", 0) > self.JITTER_HIGH_PCT:
            score += 20
        if h.get("shimmer_percent", 0) > self.SHIMMER_HIGH_PCT:
            score += 15
        if h.get("pitch_std_hz", 999) < self.PITCH_STD_LOW_HZ:
            score += 15
        if h.get("mean_energy_db", 0) < self.ENERGY_LOW_DB:
            score += 15
        if 0 < h.get("speech_rate", 999) < self.SPEECH_RATE_LOW:
            score += 15
        if h.get("pause_ratio", 0) > self.PAUSE_RATIO_HIGH:
            score += 10
        if 0 < h.get("hnr_db", 999) < self.HNR_LOW_DB:
            score += 10
        return min(100.0, score)

    @staticmethod
    def _build_message(risk: float, factors: List[str]) -> str:
        if not factors:
            return "Parkinson's vocal markers are within normal range."
        header = f"Parkinson's risk score: {risk:.0f}/100."
        return f"{header} Detected: {'; '.join(factors)}."
