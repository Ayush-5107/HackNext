"""
Pydantic schemas — request / response models for the FastAPI layer.
"""

from __future__ import annotations
from datetime import datetime
from enum import Enum
from typing import List, Optional

from pydantic import BaseModel, Field


# ─────────────────────────────────────────────────
# Valid Diseases (shown in Swagger dropdown)
# ─────────────────────────────────────────────────
class TrackedDisease(str, Enum):
    """Diseases the engine can analyse via vocal biomarkers."""
    DEPRESSION = "depression"
    NEUROLOGICAL = "neurological"
    PARKINSONS = "parkinsons"
    DEMENTIA = "dementia"
    RESPIRATORY = "respiratory"


VALID_DISEASE_NAMES = [d.value for d in TrackedDisease]


# ─────────────────────────────────────────────────
# Patient
# ─────────────────────────────────────────────────
class PatientCreate(BaseModel):
    """Register a new patient for voice biomarker tracking."""
    name: str = Field(..., description="Patient's full name", examples=["John Doe"])
    tracked_conditions: List[TrackedDisease] = Field(
        default=list(TrackedDisease),
        description="Diseases to monitor. Only selected conditions will be analysed on upload.",
        examples=[["parkinsons", "depression"]],
    )
    medication_name: Optional[str] = Field(
        None,
        description="Name of prescribed medication (for efficacy tracking)",
        examples=["Levodopa"],
    )
    medication_start_date: Optional[datetime] = Field(
        None,
        description="When medication was started (ISO 8601)",
        examples=["2026-01-15T00:00:00"],
    )


class PatientResponse(BaseModel):
    id: int
    name: str
    tracked_conditions: List[str]
    medication_name: Optional[str]
    medication_start_date: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True


class PatientUpdate(BaseModel):
    """Update patient tracking settings."""
    tracked_conditions: Optional[List[TrackedDisease]] = Field(
        None,
        description="Update the diseases to monitor",
        examples=[["parkinsons", "respiratory", "depression"]],
    )
    medication_name: Optional[str] = Field(None, examples=["Donepezil"])
    medication_start_date: Optional[datetime] = None


# ─────────────────────────────────────────────────
# Vocal Features
# ─────────────────────────────────────────────────
class VocalFeaturesResponse(BaseModel):
    """All 13+ vocal biomarkers extracted from a single recording."""
    mean_pitch_hz: float = Field(..., description="Mean fundamental frequency (F0)")
    pitch_std_hz: float = Field(..., description="Pitch variability — low = monotone")
    jitter_percent: float = Field(..., description="F0 perturbation — tremor proxy")
    shimmer_percent: float = Field(..., description="Amplitude perturbation — instability")
    hnr_db: float = Field(..., description="Harmonics-to-Noise Ratio — low = breathy")
    speech_rate: float = Field(..., description="Syllable peaks per second of speech")
    pause_duration_sec: float = Field(..., description="Total non-speech time (seconds)")
    pause_ratio: float = Field(..., description="Pause ÷ total duration (0-1)")
    total_duration_sec: float = Field(..., description="Recording length (seconds)")
    mean_energy_db: float = Field(..., description="Average loudness in dB")
    phrase_count: int = Field(..., description="Number of speech segments")
    mean_phrase_length_sec: float = Field(..., description="Average speech segment duration")
    spectral_centroid_hz: float = Field(..., description="Voice brightness / spectral center")
    mfcc_means: List[float] = Field(..., description="Mean of 13 MFCC coefficients")
    mfcc_stds: List[float] = Field(..., description="Std dev of 13 MFCC coefficients")


# ─────────────────────────────────────────────────
# Disease Score
# ─────────────────────────────────────────────────
class DiseaseScoreResponse(BaseModel):
    """Per-disease analysis result with risk scoring and explanations."""
    disease_name: str = Field(..., description="Which disease was analysed")
    risk_score: float = Field(..., description="Risk score 0-100 (higher = more concern)")
    severity: str = Field(..., description="normal / mild / moderate / severe")
    trend: str = Field(..., description="improving / stable / worsening / insufficient_data")
    contributing_factors: List[str] = Field(..., description="Human-readable factor list")
    detail_message: str = Field(..., description="Full explanation message")
    alert_level: str = Field(..., description="info / warning / critical")
    top_features: List[str] = Field(..., description="Ranked biomarker names driving the score")

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────────
# Full Analysis (single recording)
# ─────────────────────────────────────────────────
class FullAnalysisResponse(BaseModel):
    """Complete analysis result from a single voice recording."""
    id: int
    patient_id: int
    timestamp: datetime
    features: VocalFeaturesResponse
    overall_health_score: float = Field(..., description="Overall health 0-100 (higher = better)")
    primary_concern: Optional[str] = Field(None, description="Disease with highest risk")
    medication_efficacy: Optional[str] = Field(None, description="improving / no_change / worsening")
    summary_message: str = Field(..., description="One-line XAI summary")
    disease_scores: List[DiseaseScoreResponse]

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────────
# Vocal Record (compact history view)
# ─────────────────────────────────────────────────
class VocalRecordResponse(BaseModel):
    """Compact view of a past recording (for history lists)."""
    id: int
    patient_id: int
    timestamp: datetime
    overall_health_score: float
    primary_concern: Optional[str]
    summary_message: str
    disease_scores: List[DiseaseScoreResponse]

    class Config:
        from_attributes = True
