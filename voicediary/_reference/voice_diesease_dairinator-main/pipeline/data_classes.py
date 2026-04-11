"""
Shared data classes used across all 7 pipeline stages.
These are plain dataclasses — no DB or Pydantic coupling.
"""

from __future__ import annotations
from dataclasses import dataclass, field
from enum import Enum
from typing import Dict, List, Optional
import numpy as np


# ──────────────────────────────────────────────
# Stage 1 — Audio Ingestion
# ──────────────────────────────────────────────
@dataclass
class AudioSample:
    """Raw audio loaded into memory."""
    file_path: str
    signal: np.ndarray
    sample_rate: int
    duration_seconds: float
    original_format: str          # e.g. "wav", "mp3"


# ──────────────────────────────────────────────
# Stage 2 — Preprocessing
# ──────────────────────────────────────────────
@dataclass
class CleanedAudio:
    """Audio after noise reduction, trimming, normalisation."""
    signal: np.ndarray
    sample_rate: int
    duration_seconds: float
    noise_reduced: bool
    silence_trimmed: bool
    normalized: bool


# ──────────────────────────────────────────────
# Stage 3 — Feature Extraction
# ──────────────────────────────────────────────
@dataclass
class VocalFeatures:
    """All vocal biomarkers extracted from a single recording."""

    # Pitch / F0
    mean_pitch_hz: float = 0.0
    pitch_std_hz: float = 0.0         # pitch variability

    # Voice quality
    jitter_percent: float = 0.0       # F0 perturbation  (tremor proxy)
    shimmer_percent: float = 0.0      # amplitude perturbation
    hnr_db: float = 0.0               # harmonics-to-noise ratio (breathiness)

    # Temporal
    speech_rate: float = 0.0          # syllable-peaks / speaking-time
    pause_duration_sec: float = 0.0   # total non-speech time
    pause_ratio: float = 0.0          # pause / total duration
    total_duration_sec: float = 0.0

    # Energy
    mean_energy_db: float = 0.0

    # Phrase structure (respiratory)
    phrase_count: int = 0
    mean_phrase_length_sec: float = 0.0

    # Spectral
    spectral_centroid_hz: float = 0.0

    # MFCC summary (mean + std of 13 coefficients → 26 values)
    mfcc_means: List[float] = field(default_factory=lambda: [0.0] * 13)
    mfcc_stds: List[float] = field(default_factory=lambda: [0.0] * 13)

    def to_dict(self) -> Dict[str, object]:
        return {
            "mean_pitch_hz": self.mean_pitch_hz,
            "pitch_std_hz": self.pitch_std_hz,
            "jitter_percent": self.jitter_percent,
            "shimmer_percent": self.shimmer_percent,
            "hnr_db": self.hnr_db,
            "speech_rate": self.speech_rate,
            "pause_duration_sec": self.pause_duration_sec,
            "pause_ratio": self.pause_ratio,
            "total_duration_sec": self.total_duration_sec,
            "mean_energy_db": self.mean_energy_db,
            "phrase_count": self.phrase_count,
            "mean_phrase_length_sec": self.mean_phrase_length_sec,
            "spectral_centroid_hz": self.spectral_centroid_hz,
            "mfcc_means": self.mfcc_means,
            "mfcc_stds": self.mfcc_stds,
        }


# ──────────────────────────────────────────────
# Stage 4 — Disease Analysis
# ──────────────────────────────────────────────
class Severity(str, Enum):
    NORMAL = "normal"
    MILD = "mild"
    MODERATE = "moderate"
    SEVERE = "severe"


class Trend(str, Enum):
    IMPROVING = "improving"
    STABLE = "stable"
    WORSENING = "worsening"
    INSUFFICIENT_DATA = "insufficient_data"


@dataclass
class DiseaseReport:
    """Output from a single disease analyzer."""
    disease_name: str                           # e.g. "depression"
    risk_score: float = 0.0                     # 0-100, higher = more concern
    severity: Severity = Severity.NORMAL
    trend: Trend = Trend.INSUFFICIENT_DATA
    contributing_factors: List[str] = field(default_factory=list)
    detail_message: str = ""


# ──────────────────────────────────────────────
# Stage 5 — Risk Scoring
# ──────────────────────────────────────────────
@dataclass
class ScoredResult:
    """Aggregated scores across all diseases."""
    disease_scores: List[DiseaseReport] = field(default_factory=list)
    overall_health_score: float = 100.0         # 0-100, higher = better
    primary_concern: Optional[str] = None       # disease with highest risk
    medication_efficacy: Optional[str] = None   # "improving" / "no change" / None


# ──────────────────────────────────────────────
# Stage 6 — XAI Explanations
# ──────────────────────────────────────────────
class AlertLevel(str, Enum):
    INFO = "info"
    WARNING = "warning"
    CRITICAL = "critical"


@dataclass
class Explanation:
    """Human-readable explanation for one disease."""
    disease_name: str
    message: str
    alert_level: AlertLevel = AlertLevel.INFO
    top_features: List[str] = field(default_factory=list)  # ranked feature names


@dataclass
class ExplainedResult:
    """Final pipeline output with explanations attached."""
    features: VocalFeatures = field(default_factory=VocalFeatures)
    scored: ScoredResult = field(default_factory=ScoredResult)
    explanations: List[Explanation] = field(default_factory=list)
    summary_message: str = ""
