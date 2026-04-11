"""
Database — SQLAlchemy ORM models and session factory.

Tables:
  • patients        — patient profile with tracked conditions
  • vocal_records   — one row per audio upload (all features + scores)
  • disease_scores  — per-disease breakdown for each recording
"""

from __future__ import annotations
from datetime import datetime

from sqlalchemy import (
    Column, Integer, String, Float, DateTime, Text, JSON,
    ForeignKey, create_engine,
)
from sqlalchemy.orm import declarative_base, sessionmaker, relationship

DATABASE_URL = "sqlite:///./voice_biomarker.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# ─────────────────────────────────────────────────
# Patient
# ─────────────────────────────────────────────────
class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    tracked_conditions = Column(JSON, default=list)  # ["depression","neurological",...]
    medication_name = Column(String, nullable=True)
    medication_start_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    records = relationship("VocalRecord", back_populates="patient")


# ─────────────────────────────────────────────────
# Vocal Record  (one per audio upload)
# ─────────────────────────────────────────────────
class VocalRecord(Base):
    __tablename__ = "vocal_records"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    # ── Stage 3 features ─────────────────────────
    mean_pitch_hz = Column(Float, default=0.0)
    pitch_std_hz = Column(Float, default=0.0)
    jitter_percent = Column(Float, default=0.0)
    shimmer_percent = Column(Float, default=0.0)
    hnr_db = Column(Float, default=0.0)
    speech_rate = Column(Float, default=0.0)
    pause_duration_sec = Column(Float, default=0.0)
    pause_ratio = Column(Float, default=0.0)
    total_duration_sec = Column(Float, default=0.0)
    mean_energy_db = Column(Float, default=0.0)
    phrase_count = Column(Integer, default=0)
    mean_phrase_length_sec = Column(Float, default=0.0)
    spectral_centroid_hz = Column(Float, default=0.0)
    mfcc_means = Column(JSON, default=list)
    mfcc_stds = Column(JSON, default=list)

    # ── Stage 5 scores ───────────────────────────
    overall_health_score = Column(Float, default=100.0)
    primary_concern = Column(String, nullable=True)
    medication_efficacy = Column(String, nullable=True)

    # ── Stage 6 XAI ──────────────────────────────
    summary_message = Column(Text, default="")

    patient = relationship("Patient", back_populates="records")
    disease_scores = relationship("DiseaseScore", back_populates="record")


# ─────────────────────────────────────────────────
# Disease Score  (per-disease per-recording)
# ─────────────────────────────────────────────────
class DiseaseScore(Base):
    __tablename__ = "disease_scores"

    id = Column(Integer, primary_key=True, index=True)
    record_id = Column(Integer, ForeignKey("vocal_records.id"), index=True)
    disease_name = Column(String, index=True)
    risk_score = Column(Float, default=0.0)
    severity = Column(String, default="normal")
    trend = Column(String, default="insufficient_data")
    contributing_factors = Column(JSON, default=list)
    detail_message = Column(Text, default="")
    alert_level = Column(String, default="info")
    top_features = Column(JSON, default=list)

    record = relationship("VocalRecord", back_populates="disease_scores")


# ── Create all tables ────────────────────────────
Base.metadata.create_all(bind=engine)
