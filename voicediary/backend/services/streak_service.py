"""
Streak tracking service — rewritten for Supabase.
"""

import logging
from datetime import datetime, timezone, timedelta

logger = logging.getLogger("voicediary.streak")


async def update_streak(patient_id: str, sb) -> dict:
    """Update the patient's recording streak in Supabase."""
    result = sb.table("users").select(
        "streak_current, streak_longest, last_recorded_date, freeze_available"
    ).eq("user_id", patient_id).execute()

    if not result.data:
        return {"current": 0, "longest": 0}

    user = result.data[0]
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    last_date = user.get("last_recorded_date")

    current = user.get("streak_current", 0)
    longest = user.get("streak_longest", 0)
    freeze = user.get("freeze_available", True)

    if last_date == today:
        # Already recorded today
        return {"current": current, "longest": longest}

    if last_date:
        try:
            last_dt = datetime.strptime(last_date, "%Y-%m-%d")
            today_dt = datetime.strptime(today, "%Y-%m-%d")
            diff = (today_dt - last_dt).days

            if diff == 1:
                current += 1
            elif diff == 2 and freeze:
                current += 1
                freeze = False
                logger.info("Streak freeze used for patient %s", patient_id)
            else:
                current = 1
        except Exception:
            current = 1
    else:
        current = 1

    if current > longest:
        longest = current

    updates = {
        "streak_current": current,
        "streak_longest": longest,
        "last_recorded_date": today,
        "freeze_available": freeze,
    }

    sb.table("users").update(updates).eq("user_id", patient_id).execute()

    return {"current": current, "longest": longest}
