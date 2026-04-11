"""
Pydantic v2 request and response models for the VoiceDiary API.
All float fields rounded to 3 decimal places. All datetime fields as ISO 8601.
"""

from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator


# ─────────────────────── REQUEST MODELS ───────────────────────


class SignupRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    age: int = Field(..., ge=1, le=150)
    email: str = Field(..., min_length=5)
    password: str = Field(..., min_length=6)
    role: Literal["patient", "doctor"]
    location: str = Field(default="")
    conditions: list[str] = Field(default_factory=list)
    language: Literal["english", "hindi", "marathi"] = "english"


class LoginRequest(BaseModel):
    email: str
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


class OnboardingRequest(BaseModel):
    name: str = Field(..., min_length=1)
    age: int = Field(..., ge=1, le=150)
    location: str = ""
    conditions: list[str] = Field(default_factory=list)
    language: Literal["english", "hindi", "marathi"] = "english"


class AddPatientRequest(BaseModel):
    patient_uid: str = Field(..., min_length=6, max_length=6)


class ChatMessageRequest(BaseModel):
    message: str = Field(..., min_length=1)
    thread_id: str | None = None
    context_patient_id: str | None = None


class UpdateSettingsRequest(BaseModel):
    theme: Literal["dark", "light"] = "dark"
    font_size: Literal["small", "medium", "large"] = "medium"
    language: Literal["english", "hindi", "marathi"] = "english"
    reminder_time: str = "08:00"


class SOSContactsRequest(BaseModel):
    contacts: list[SOSContactItem] = Field(default_factory=list)


class SOSContactItem(BaseModel):
    name: str
    phone: str


# Fix forward reference — rebuild SOSContactsRequest after SOSContactItem is defined
SOSContactsRequest.model_rebuild()


class StreakUpdateRequest(BaseModel):
    patient_id: str


class BadgeCheckRequest(BaseModel):
    patient_id: str


# ─────────────────────── RESPONSE MODELS ───────────────────────


class TokenResponse(BaseModel):
    token: str
    refresh_token: str
    user_id: str
    user_data: dict


class UserResponse(BaseModel):
    user_id: str
    name: str
    email: str
    role: str
    age: int
    location: str
    conditions: list[str]
    language: str
    streaks: dict
    badges: list[dict]
    engagement: dict
    settings: dict
    sos_contacts: list[dict]


class RiskFlagsResponse(BaseModel):
    parkinson: float = 0.0
    asthma: float = 0.0
    cardiac: float = 0.0
    depression: float = 0.0
    stroke: float = 0.0

    @field_validator("*", mode="before")
    @classmethod
    def round_floats(cls, v: float) -> float:
        if isinstance(v, float):
            return round(v, 3)
        return v


class SessionResponse(BaseModel):
    session_id: str
    patient_id: str
    timestamp: str
    health_score: float = 0.0
    score_band: str = "green"
    risk_flags: dict = Field(default_factory=dict)
    alert_flag: bool = False
    features: dict | None = None

    @field_validator("health_score", mode="before")
    @classmethod
    def round_score(cls, v: float) -> float:
        if isinstance(v, float):
            return round(v, 3)
        return v


class HealthScoreResponse(BaseModel):
    health_score: float
    score_band: str
    risk_flags: dict
    alert_flag: bool
    alert_reason: str | None = None

    @field_validator("health_score", mode="before")
    @classmethod
    def round_score(cls, v: float) -> float:
        if isinstance(v, float):
            return round(v, 3)
        return v


class BadgeResponse(BaseModel):
    id: str
    name: str
    earned: bool = False
    earned_date: str | None = None
    progress: int = 0
    goal: int = 1


class StreakResponse(BaseModel):
    current: int = 0
    longest: int = 0
    last_recorded_date: str | None = None
    freeze_available: bool = True


class AdviceResponse(BaseModel):
    advice_text: str
    generated_at: str


class ChatReplyResponse(BaseModel):
    reply: str
    thread_id: str
