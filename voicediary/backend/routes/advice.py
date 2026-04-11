"""
Advice routes — rewritten for Supabase.
"""

import logging
from fastapi import APIRouter, HTTPException, Depends
from db.database import get_supabase
from routes.auth import get_current_user

logger = logging.getLogger("voicediary.advice")
router = APIRouter()


@router.get("/{patient_id}")
async def get_advice(patient_id: str, user: dict = Depends(get_current_user)):
    sb = get_supabase()

    # Get latest session with advice
    result = (
        sb.table("sessions")
        .select("advice_text, timestamp")
        .eq("patient_id", patient_id)
        .order("timestamp", desc=True)
        .limit(1)
        .execute()
    )

    if not result.data or not result.data[0].get("advice_text"):
        # Generate fresh advice
        try:
            sessions = (
                sb.table("sessions")
                .select("features, health_score, risk_flags")
                .eq("patient_id", patient_id)
                .order("timestamp", desc=True)
                .limit(1)
                .execute()
            )

            if sessions.data:
                from services.llm_service import generate_advice
                features = sessions.data[0].get("features", {})
                score_data = {
                    "health_score": sessions.data[0].get("health_score", 75),
                    "risk_flags": sessions.data[0].get("risk_flags", {}),
                }
                advice_text = await generate_advice(features, score_data)
                return {"advice_text": advice_text, "generated_at": sessions.data[0].get("timestamp")}
        except Exception as exc:
            logger.warning("Advice generation failed: %s", exc)

        return {
            "advice_text": "Start recording daily to receive personalized health advice based on your voice biomarkers.",
            "generated_at": None,
        }

    return {
        "advice_text": result.data[0]["advice_text"],
        "generated_at": result.data[0]["timestamp"],
    }
