"""
Analysis routes — rewritten for Supabase.
"""

import logging
from fastapi import APIRouter, HTTPException, Depends
from db.database import get_supabase
from routes.auth import get_current_user

logger = logging.getLogger("voicediary.analyze")
router = APIRouter()


@router.get("/{patient_id}")
async def get_analysis(patient_id: str, days: int = 7, user: dict = Depends(get_current_user)):
    sb = get_supabase()

    sessions = (
        sb.table("sessions")
        .select("*")
        .eq("patient_id", patient_id)
        .order("timestamp", desc=True)
        .limit(days)
        .execute()
    )

    if not sessions.data:
        return {
            "avg_score": 0,
            "trend": "stable",
            "dominant_flag": None,
            "sessions": [],
        }

    data = sessions.data
    scores = [s["health_score"] for s in data if s.get("health_score") is not None]
    avg_score = round(sum(scores) / len(scores), 1) if scores else 0

    # Trend
    if len(scores) >= 3:
        recent = sum(scores[:3]) / 3
        older = sum(scores[-3:]) / 3
        if recent > older + 5:
            trend = "improving"
        elif recent < older - 5:
            trend = "declining"
        else:
            trend = "stable"
    else:
        trend = "stable"

    # Dominant flag
    dominant_flag = None
    if data[0].get("risk_flags"):
        flags = data[0]["risk_flags"]
        if isinstance(flags, dict):
            max_flag = max(flags, key=lambda k: flags[k])
            if flags[max_flag] > 0.3:
                dominant_flag = max_flag

    return {
        "avg_score": avg_score,
        "trend": trend,
        "dominant_flag": dominant_flag,
        "sessions": data,
    }


@router.get("/summary/{patient_id}")
async def get_summary(patient_id: str, user: dict = Depends(get_current_user)):
    sb = get_supabase()

    sessions = (
        sb.table("sessions")
        .select("health_score, risk_flags")
        .eq("patient_id", patient_id)
        .order("timestamp", desc=True)
        .limit(7)
        .execute()
    )

    if not sessions.data:
        return {"avg_score": 0, "trend": "stable", "dominant_flag": None}

    scores = [s["health_score"] for s in sessions.data if s.get("health_score")]
    avg = round(sum(scores) / len(scores), 1) if scores else 0

    if len(scores) >= 3:
        r = sum(scores[:3]) / 3
        o = sum(scores[-3:]) / 3
        trend = "improving" if r > o + 5 else ("declining" if r < o - 5 else "stable")
    else:
        trend = "stable"

    dominant = None
    if sessions.data[0].get("risk_flags"):
        flags = sessions.data[0]["risk_flags"]
        if isinstance(flags, dict):
            top = max(flags, key=lambda k: flags[k])
            if flags[top] > 0.3:
                dominant = top

    return {"avg_score": avg, "trend": trend, "dominant_flag": dominant}
