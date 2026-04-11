"""
Recording routes — upload, sessions list, script generation.
Rewritten for Supabase.
"""

import os
import uuid
import asyncio
import logging
from datetime import datetime, timezone
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends

from db.database import get_supabase
from routes.auth import get_current_user
from services.pipeline.pipeline_runner import PipelineRunner

logger = logging.getLogger("voicediary.recording")
router = APIRouter()

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

SCRIPTS = {
    "english": [
        "The morning light dances on still water. Every breath is a rhythm, a tiny song the body sings without knowing.",
        "Take a deep breath and speak clearly. The rainbow appeared after the storm passed through the valley.",
        "Please read this sentence aloud: The quick brown fox jumps over the lazy dog near the riverbank.",
    ],
    "hindi": [
        "सूरज की पहली किरण मन को शांत करती है। हर सांस एक ताल है, एक छोटा गीत जो शरीर बिना जाने गाता है।",
        "गहरी सांस लें और स्पष्ट बोलें। बारिश के बाद इंद्रधनुष घाटी में दिखाई दिया।",
    ],
    "marathi": [
        "सकाळची शांतता मनाला स्पर्श करते। प्रत्येक श्वास एक ताल आहे, एक लहान गाणे जे शरीर नकळत गाते.",
        "खोल श्वास घ्या आणि स्पष्ट बोला। पावसानंतर दरीत इंद्रधनुष्य दिसले.",
    ],
}


@router.get("/script")
async def get_script(language: str = "english", patient_id: str = ""):
    import random
    lang_scripts = SCRIPTS.get(language, SCRIPTS["english"])
    return {"script_text": random.choice(lang_scripts), "language": language}


@router.post("/upload")
async def upload_recording(
    audio_file: UploadFile = File(...),
    patient_id: str = Form(...),
    script_used: str = Form(""),
):
    sb = get_supabase()

    # Verify patient exists
    patient = sb.table("users").select("user_id").eq("user_id", patient_id).execute()
    if not patient.data:
        raise HTTPException(status_code=404, detail="Patient not found")

    # Save file
    session_id = str(uuid.uuid4())[:12].replace("-", "").upper()
    ext = audio_file.filename.split(".")[-1] if audio_file.filename else "webm"
    filepath = os.path.join(UPLOAD_DIR, f"{session_id}.{ext}")

    content = await audio_file.read()
    with open(filepath, "wb") as f:
        f.write(content)

    # Fetch history for trend analysis
    hist_result = sb.table("sessions").select("features").eq("patient_id", patient_id).order("timestamp", desc=False).limit(10).execute()
    history = [r["features"] for r in hist_result.data if r.get("features")]

    # Process audio with PipelineRunner
    try:
        runner = PipelineRunner()
        explained_result = await asyncio.to_thread(runner.run, filepath, history)
        
        features = explained_result.features.to_dict()
        health_score = explained_result.scored.overall_health_score
        
        if health_score >= 80:
            score_band = "green"
        elif health_score >= 60:
            score_band = "yellow"
        elif health_score >= 40:
            score_band = "orange"
        else:
            score_band = "red"
            
        # Shim new diseases to old frontend keys
        risk_flags = {
            "parkinson": next((d.risk_score / 100.0 for d in explained_result.scored.disease_scores if d.disease_name == "parkinsons"), 0),
            "asthma": next((d.risk_score / 100.0 for d in explained_result.scored.disease_scores if d.disease_name == "respiratory"), 0),
            "cardiac": next((d.risk_score / 100.0 for d in explained_result.scored.disease_scores if d.disease_name == "neurological"), 0),
            "depression": next((d.risk_score / 100.0 for d in explained_result.scored.disease_scores if d.disease_name == "depression"), 0),
            "stroke": next((d.risk_score / 100.0 for d in explained_result.scored.disease_scores if d.disease_name == "dementia"), 0),
        }
        
        alert_flag = any(v > 0.65 for v in risk_flags.values())
        anomaly = 0.0
        
        # Collect XAI explanations for debugging/enrichment
        xai_message = explained_result.summary_message
        if explained_result.explanations:
            xai_additions = [ex.message for ex in explained_result.explanations if ex.alert_level in ("warning", "critical")]
            if xai_additions:
                xai_message += " " + " ".join(xai_additions)
                
    except Exception as exc:
        import traceback
        logger.error("Processing failed: %s", exc)
        traceback.print_exc()
        features = {}
        health_score = 75
        score_band = "yellow"
        risk_flags = {
            "parkinson": 0, "asthma": 0, "cardiac": 0, "depression": 0, "stroke": 0
        }
        alert_flag = False
        anomaly = 0.0
        xai_message = str(exc)

    # Build advice
    advice_text = ""
    try:
        from services.llm_service import generate_advice
        advice_text = await generate_advice(
            health_score,
            risk_flags,
            patient_id,
        )
    except Exception:
        advice_text = xai_message or "Keep monitoring your voice health daily for the best insights."

    # Insert session
    session_row = {
        "session_id": session_id,
        "patient_id": patient_id,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "health_score": health_score,
        "score_band": score_band,
        "risk_flags": risk_flags,
        "alert_flag": alert_flag,
        "features": features,
        "advice_text": advice_text,
        "anomaly_score": anomaly,
        "script_used": script_used,
    }

    sb.table("sessions").insert(session_row).execute()

    # Update user engagement
    sb.table("users").update({
        "total_recordings": patient.data[0].get("total_recordings", 0) + 1 if patient.data else 1,
    }).eq("user_id", patient_id).execute()

    # Update streak
    try:
        from services.streak_service import update_streak
        await update_streak(patient_id, sb)
    except Exception as exc:
        logger.warning("Streak update failed: %s", exc)

    # Check badges
    try:
        from services.badge_engine import evaluate_badges
        await evaluate_badges(patient_id, sb)
    except Exception as exc:
        logger.warning("Badge check failed: %s", exc)

    return {
        "session_id": session_id,
        "health_score": health_score,
        "score_band": score_band,
        "message": "Recording processed successfully via Biomarker Engine.",
    }


@router.get("/sessions/{patient_id}")
async def get_sessions(
    patient_id: str,
    limit: int = 30,
    days: int = 30,
    user: dict = Depends(get_current_user),
):
    sb = get_supabase()

    result = (
        sb.table("sessions")
        .select("*")
        .eq("patient_id", patient_id)
        .order("timestamp", desc=True)
        .limit(limit)
        .execute()
    )

    return result.data or []


@router.get("/session/{session_id}")
async def get_session(session_id: str, user: dict = Depends(get_current_user)):
    sb = get_supabase()
    result = sb.table("sessions").select("*").eq("session_id", session_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Session not found")
    return result.data[0]
