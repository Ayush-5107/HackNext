"""
Badges and streaks routes — rewritten for Supabase.
"""

import logging
from fastapi import APIRouter, Depends
from db.database import get_supabase
from routes.auth import get_current_user

logger = logging.getLogger("voicediary.badges")
router = APIRouter()


@router.post("/check")
async def check_badges(body: dict, user: dict = Depends(get_current_user)):
    patient_id = body.get("patient_id", user["user_id"])
    sb = get_supabase()

    try:
        from services.badge_engine import evaluate_badges
        new_badges = await evaluate_badges(patient_id, sb)
    except Exception as exc:
        logger.warning("Badge evaluation failed: %s", exc)
        new_badges = []

    # Return all badges
    result = sb.table("users").select("badges").eq("user_id", patient_id).execute()
    all_badges = result.data[0].get("badges", []) if result.data else []

    return {
        "newly_earned": new_badges,
        "all_badges": all_badges,
    }


@router.get("/streak/{patient_id}")
async def get_streak(patient_id: str, user: dict = Depends(get_current_user)):
    sb = get_supabase()

    result = (
        sb.table("users")
        .select("streak_current, streak_longest, last_recorded_date, freeze_available")
        .eq("user_id", patient_id)
        .execute()
    )

    if not result.data:
        return {"current": 0, "longest": 0, "last_recorded_date": None, "freeze_available": True}

    u = result.data[0]
    return {
        "current": u.get("streak_current", 0),
        "longest": u.get("streak_longest", 0),
        "last_recorded_date": u.get("last_recorded_date"),
        "freeze_available": u.get("freeze_available", True),
    }


@router.get("/leaderboard")
async def leaderboard(limit: int = 10):
    sb = get_supabase()

    result = (
        sb.table("users")
        .select("user_id, name, streak_current")
        .eq("role", "patient")
        .order("streak_current", desc=True)
        .limit(limit)
        .execute()
    )

    return [
        {
            "rank": i + 1,
            "initials": u["name"][:2].upper() if u.get("name") else "??",
            "streak": u.get("streak_current", 0),
        }
        for i, u in enumerate(result.data or [])
    ]
