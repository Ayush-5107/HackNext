"""
Voice Biomarker Engine — FastAPI Application

Analyses vocal biomarkers to track disease progression across:
  • Depression          — monotone pitch, slow speech, excessive pausing
  • Neurological        — jitter, shimmer, bradykinesia
  • Parkinson's         — vocal fold rigidity, monopitch, hypophonia, HNR
  • Dementia            — word-finding pauses, hesitation, speech rate decline
  • Respiratory         — breathiness (HNR), short phrases, gasping
"""

from __future__ import annotations
import os
import shutil
from typing import List

from fastapi import FastAPI, Depends, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import (
    SessionLocal,
    Patient,
    VocalRecord,
    DiseaseScore,
)
from models import (
    PatientCreate, PatientResponse, PatientUpdate,
    VocalRecordResponse, FullAnalysisResponse,
    VocalFeaturesResponse, DiseaseScoreResponse,
    VALID_DISEASE_NAMES,
)
from pipeline.pipeline_runner import PipelineRunner
from pipeline.analyzers import ALL_ANALYZERS

# ── Analyzer lookup by disease name ──────────────
ANALYZER_MAP = {cls.DISEASE_NAME: cls for cls in ALL_ANALYZERS}

# ── Swagger tags ─────────────────────────────────
tags_metadata = [
    {
        "name": "Patients",
        "description": "Create, list, and update patient profiles. "
                       "Set which diseases to track and medication info.",
    },
    {
        "name": "Voice Analysis",
        "description": "Upload audio recordings to run the full 7-stage biomarker pipeline. "
                       "Extracts 13+ vocal features, scores risk for each tracked disease, "
                       "and generates explainable AI summaries.",
    },
    {
        "name": "History & Records",
        "description": "Retrieve past analysis results and detailed per-recording breakdowns.",
    },
    {
        "name": "System",
        "description": "System info and health checks.",
    },
]

# ── App ──────────────────────────────────────────
app = FastAPI(
    title="🎙️ Voice Biomarker Engine",
    description=(
        "## Vocal Biomarker Disease Progression Tracker\n\n"
        "Analyses voice recordings to detect and track:\n\n"
        "| Disease | Key Biomarkers |\n"
        "|---------|---------------|\n"
        "| **Depression** | Monotone pitch, slow speech rate, long pauses, low energy |\n"
        "| **Neurological** | Jitter (tremor), shimmer, amplitude instability |\n"
        "| **Parkinson's** | Vocal fold rigidity, monopitch, hypophonia, HNR, freezing |\n"
        "| **Dementia** | Word-finding pauses, hesitation ratio, speech rate decline |\n"
        "| **Respiratory** | Breathiness (HNR), short phrase length, gasping pattern |\n\n"
        "### Valid disease values\n"
        f"`{VALID_DISEASE_NAMES}`\n\n"
        "### Pipeline stages\n"
        "1. **Audio Ingestion** → validate & load (WAV, MP3, OGG, M4A, FLAC)\n"
        "2. **Preprocessing** → noise reduction, silence trim, normalisation\n"
        "3. **Feature Extraction** → 13+ vocal biomarkers\n"
        "4. **Disease Analysis** → per-condition risk assessment\n"
        "5. **Risk Scoring** → aggregate scores + medication efficacy\n"
        "6. **XAI Engine** → human-readable explanations\n"
        "7. **Persistence** → store results in SQLite\n"
    ),
    version="2.0.0",
    openapi_tags=tags_metadata,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ─────────────────────────────────────────────────
# System
# ─────────────────────────────────────────────────
@app.get("/", tags=["System"], summary="Health check")
def root():
    """Returns API status and valid disease list."""
    return {
        "status": "running",
        "version": "2.0.0",
        "valid_diseases": VALID_DISEASE_NAMES,
        "pipeline_stages": 7,
    }


@app.get("/diseases", tags=["System"], summary="List valid diseases")
def list_diseases():
    """Returns all diseases the engine can track, with descriptions."""
    return {
        "depression": "Monitors monotone pitch, slow speech rate, excessive pausing, low energy",
        "neurological": "Monitors jitter (tremor), shimmer, amplitude instability, bradykinesia",
        "parkinsons": "Monitors vocal fold rigidity, monopitch, hypophonia, HNR, speech freezing",
        "dementia": "Monitors word-finding pauses, hesitation ratio, speech rate decline",
        "respiratory": "Monitors breathiness (HNR), short phrase length, gasping patterns (Asthma/COPD)",
    }


# ─────────────────────────────────────────────────
# Patient CRUD
# ─────────────────────────────────────────────────
@app.post(
    "/patients/",
    response_model=PatientResponse,
    tags=["Patients"],
    summary="Register a new patient",
)
def create_patient(patient: PatientCreate, db: Session = Depends(get_db)):
    """
    Create a patient profile and select which diseases to track.

    **Valid diseases:** `depression`, `neurological`, `parkinsons`, `dementia`, `respiratory`

    Only the selected conditions will be analysed when audio is uploaded.
    """
    # Validate conditions
    for c in patient.tracked_conditions:
        if c.value not in VALID_DISEASE_NAMES:
            raise HTTPException(
                400,
                f"Invalid condition '{c.value}'. Valid: {VALID_DISEASE_NAMES}"
            )

    db_patient = Patient(
        name=patient.name,
        tracked_conditions=[c.value for c in patient.tracked_conditions],
        medication_name=patient.medication_name,
        medication_start_date=patient.medication_start_date,
    )
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient


@app.get(
    "/patients/",
    response_model=List[PatientResponse],
    tags=["Patients"],
    summary="List all patients",
)
def list_patients(db: Session = Depends(get_db)):
    return db.query(Patient).all()


@app.get(
    "/patients/{patient_id}",
    response_model=PatientResponse,
    tags=["Patients"],
    summary="Get patient details",
)
def get_patient(patient_id: int, db: Session = Depends(get_db)):
    p = db.query(Patient).filter(Patient.id == patient_id).first()
    if not p:
        raise HTTPException(404, "Patient not found")
    return p


@app.patch(
    "/patients/{patient_id}",
    response_model=PatientResponse,
    tags=["Patients"],
    summary="Update patient conditions / medication",
)
def update_patient(
    patient_id: int,
    updates: PatientUpdate,
    db: Session = Depends(get_db),
):
    """
    Update which diseases to track, medication name, or medication start date.

    **Valid diseases:** `depression`, `neurological`, `parkinsons`, `dementia`, `respiratory`
    """
    p = db.query(Patient).filter(Patient.id == patient_id).first()
    if not p:
        raise HTTPException(404, "Patient not found")

    if updates.tracked_conditions is not None:
        for c in updates.tracked_conditions:
            if c.value not in VALID_DISEASE_NAMES:
                raise HTTPException(
                    400,
                    f"Invalid condition '{c.value}'. Valid: {VALID_DISEASE_NAMES}"
                )
        p.tracked_conditions = [c.value for c in updates.tracked_conditions]
    if updates.medication_name is not None:
        p.medication_name = updates.medication_name
    if updates.medication_start_date is not None:
        p.medication_start_date = updates.medication_start_date

    db.commit()
    db.refresh(p)
    return p


# ─────────────────────────────────────────────────
# Audio Upload → Full Pipeline
# ─────────────────────────────────────────────────
@app.post(
    "/patients/{patient_id}/upload-audio",
    response_model=FullAnalysisResponse,
    tags=["Voice Analysis"],
    summary="Upload audio & run full biomarker analysis",
)
def upload_audio(
    patient_id: int,
    file: UploadFile = File(
        ...,
        description="Audio file (WAV, MP3, OGG, M4A, FLAC)",
    ),
    db: Session = Depends(get_db),
):
    """
    Upload a voice recording and run the **full 7-stage pipeline**:

    1. Ingest & validate audio format
    2. Preprocess (noise reduction, trim, normalise)
    3. Extract 13+ vocal biomarkers
    4. Run disease-specific analysers (only patient's tracked conditions)
    5. Compute risk scores & medication efficacy
    6. Generate XAI explanations
    7. Persist to database

    **Returns** full analysis with per-disease scores, explanations, and alerts.
    """
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(404, "Patient not found")

    # Save uploaded file temporarily
    temp_path = os.path.join(UPLOAD_DIR, f"temp_{patient_id}_{file.filename}")
    with open(temp_path, "wb") as buf:
        shutil.copyfileobj(file.file, buf)

    try:
        # Build history from prior records
        prior_records = (
            db.query(VocalRecord)
            .filter(VocalRecord.patient_id == patient_id)
            .order_by(VocalRecord.timestamp.asc())
            .all()
        )
        history = [_record_to_feature_dict(r) for r in prior_records]

        # Medication start index
        med_start = None
        if patient.medication_start_date:
            for i, r in enumerate(prior_records):
                if r.timestamp >= patient.medication_start_date:
                    med_start = i
                    break

        # ── Build pipeline with only the patient's tracked diseases ──
        tracked = patient.tracked_conditions or VALID_DISEASE_NAMES
        selected_analyzers = [
            cls for name, cls in ANALYZER_MAP.items()
            if name in tracked
        ]
        if not selected_analyzers:
            selected_analyzers = list(ANALYZER_MAP.values())

        runner = PipelineRunner(analyzer_classes=selected_analyzers)

        # ── Run the pipeline ─────────────────────
        result = runner.run(
            audio_file_path=temp_path,
            history=history,
            medication_start_index=med_start,
        )

        # ── Stage 7: Persist ─────────────────────
        feat = result.features
        record = VocalRecord(
            patient_id=patient_id,
            mean_pitch_hz=feat.mean_pitch_hz,
            pitch_std_hz=feat.pitch_std_hz,
            jitter_percent=feat.jitter_percent,
            shimmer_percent=feat.shimmer_percent,
            hnr_db=feat.hnr_db,
            speech_rate=feat.speech_rate,
            pause_duration_sec=feat.pause_duration_sec,
            pause_ratio=feat.pause_ratio,
            total_duration_sec=feat.total_duration_sec,
            mean_energy_db=feat.mean_energy_db,
            phrase_count=feat.phrase_count,
            mean_phrase_length_sec=feat.mean_phrase_length_sec,
            spectral_centroid_hz=feat.spectral_centroid_hz,
            mfcc_means=feat.mfcc_means,
            mfcc_stds=feat.mfcc_stds,
            overall_health_score=result.scored.overall_health_score,
            primary_concern=result.scored.primary_concern,
            medication_efficacy=result.scored.medication_efficacy,
            summary_message=result.summary_message,
        )
        db.add(record)
        db.flush()  # get record.id

        # Save per-disease scores
        for report, explanation in zip(
            result.scored.disease_scores, result.explanations
        ):
            ds = DiseaseScore(
                record_id=record.id,
                disease_name=report.disease_name,
                risk_score=report.risk_score,
                severity=report.severity.value,
                trend=report.trend.value,
                contributing_factors=report.contributing_factors,
                detail_message=report.detail_message,
                alert_level=explanation.alert_level.value,
                top_features=explanation.top_features,
            )
            db.add(ds)

        db.commit()
        db.refresh(record)

        return _build_full_response(record)

    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)


# ─────────────────────────────────────────────────
# History & Detail
# ─────────────────────────────────────────────────
@app.get(
    "/patients/{patient_id}/history",
    response_model=List[VocalRecordResponse],
    tags=["History & Records"],
    summary="Get patient's recording history",
)
def get_history(patient_id: int, db: Session = Depends(get_db)):
    """Returns all past analysis results for a patient, oldest first."""
    records = (
        db.query(VocalRecord)
        .filter(VocalRecord.patient_id == patient_id)
        .order_by(VocalRecord.timestamp.asc())
        .all()
    )
    return [_build_record_response(r) for r in records]


@app.get(
    "/records/{record_id}",
    response_model=FullAnalysisResponse,
    tags=["History & Records"],
    summary="Get detailed analysis for a specific recording",
)
def get_record_detail(record_id: int, db: Session = Depends(get_db)):
    """Returns the full biomarker breakdown + disease scores for one recording."""
    record = db.query(VocalRecord).filter(VocalRecord.id == record_id).first()
    if not record:
        raise HTTPException(404, "Record not found")
    return _build_full_response(record)


# ─────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────
def _record_to_feature_dict(r: VocalRecord) -> dict:
    """Convert a VocalRecord ORM object to a plain dict for history."""
    return {
        "mean_pitch_hz": r.mean_pitch_hz,
        "pitch_std_hz": r.pitch_std_hz,
        "jitter_percent": r.jitter_percent,
        "shimmer_percent": r.shimmer_percent,
        "hnr_db": r.hnr_db,
        "speech_rate": r.speech_rate,
        "pause_duration_sec": r.pause_duration_sec,
        "pause_ratio": r.pause_ratio,
        "total_duration_sec": r.total_duration_sec,
        "mean_energy_db": r.mean_energy_db,
        "phrase_count": r.phrase_count,
        "mean_phrase_length_sec": r.mean_phrase_length_sec,
        "spectral_centroid_hz": r.spectral_centroid_hz,
        "overall_health_score": r.overall_health_score,
    }


def _build_full_response(record: VocalRecord) -> FullAnalysisResponse:
    features = VocalFeaturesResponse(
        mean_pitch_hz=record.mean_pitch_hz,
        pitch_std_hz=record.pitch_std_hz,
        jitter_percent=record.jitter_percent,
        shimmer_percent=record.shimmer_percent,
        hnr_db=record.hnr_db,
        speech_rate=record.speech_rate,
        pause_duration_sec=record.pause_duration_sec,
        pause_ratio=record.pause_ratio,
        total_duration_sec=record.total_duration_sec,
        mean_energy_db=record.mean_energy_db,
        phrase_count=record.phrase_count,
        mean_phrase_length_sec=record.mean_phrase_length_sec,
        spectral_centroid_hz=record.spectral_centroid_hz,
        mfcc_means=record.mfcc_means or [],
        mfcc_stds=record.mfcc_stds or [],
    )
    disease_scores = [
        DiseaseScoreResponse(
            disease_name=ds.disease_name,
            risk_score=ds.risk_score,
            severity=ds.severity,
            trend=ds.trend,
            contributing_factors=ds.contributing_factors or [],
            detail_message=ds.detail_message,
            alert_level=ds.alert_level,
            top_features=ds.top_features or [],
        )
        for ds in record.disease_scores
    ]
    return FullAnalysisResponse(
        id=record.id,
        patient_id=record.patient_id,
        timestamp=record.timestamp,
        features=features,
        overall_health_score=record.overall_health_score,
        primary_concern=record.primary_concern,
        medication_efficacy=record.medication_efficacy,
        summary_message=record.summary_message,
        disease_scores=disease_scores,
    )


def _build_record_response(record: VocalRecord) -> VocalRecordResponse:
    disease_scores = [
        DiseaseScoreResponse(
            disease_name=ds.disease_name,
            risk_score=ds.risk_score,
            severity=ds.severity,
            trend=ds.trend,
            contributing_factors=ds.contributing_factors or [],
            detail_message=ds.detail_message,
            alert_level=ds.alert_level,
            top_features=ds.top_features or [],
        )
        for ds in record.disease_scores
    ]
    return VocalRecordResponse(
        id=record.id,
        patient_id=record.patient_id,
        timestamp=record.timestamp,
        overall_health_score=record.overall_health_score,
        primary_concern=record.primary_concern,
        summary_message=record.summary_message,
        disease_scores=disease_scores,
    )
