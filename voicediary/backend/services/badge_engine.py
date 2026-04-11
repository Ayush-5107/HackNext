"""
Badge evaluation engine — rewritten for Supabase.
"""

import logging
from datetime import datetime, timezone

logger = logging.getLogger("voicediary.badges")

BADGE_DEFS = {
    "first_step":     {"name": "First Step",     "goal": 1},
    "on_fire":        {"name": "On Fire",        "goal": 7},
    "committed":      {"name": "Committed",      "goal": 14},
    "health_warrior": {"name": "Health Warrior",  "goal": 30},
    "iron_voice":     {"name": "Iron Voice",     "goal": 60},
    "legendary":      {"name": "Legendary",      "goal": 90},
    "weekly_wonder":  {"name": "Weekly Wonder",  "goal": 7},
    "monthly_master": {"name": "Monthly Master", "goal": 25},
    "perfect_month":  {"name": "Perfect Month",  "goal": 30},
    "chatterbox":     {"name": "Chatterbox",     "goal": 10},
    "doctors_pet":    {"name": "Doctor's Pet",   "goal": 1},
    "safety_first":   {"name": "Safety First",   "goal": 1},
    "personalised":   {"name": "Personalised",   "goal": 1},
    "night_owl":      {"name": "Night Owl",      "goal": 1},
    "early_bird":     {"name": "Early Bird",     "goal": 1},
    "data_nerd":      {"name": "Data Nerd",      "goal": 20},
    "improving":      {"name": "Improving",      "goal": 7},
    "stable":         {"name": "Stable",         "goal": 14},
    "team_player":    {"name": "Team Player",    "goal": 5},
    "thorough":       {"name": "Thorough",       "goal": 1},
}


async def evaluate_badges(patient_id: str, sb) -> list[str]:
    """Evaluate all badge criteria for a patient. Returns list of newly earned badge IDs."""
    user_result = sb.table("users").select("*").eq("user_id", patient_id).execute()
    if not user_result.data:
        return []

    user = user_result.data[0]
    badges = user.get("badges", [])
    if not isinstance(badges, list):
        badges = []

    # Create badge lookup
    badge_map = {b["id"]: b for b in badges}
    newly_earned = []

    # Gather stats
    total_recordings = user.get("total_recordings", 0)
    streak_current = user.get("streak_current", 0)
    chatbot_interactions = user.get("chatbot_interactions", 0)
    dashboard_views = user.get("dashboard_views", 0)
    doctor_id = user.get("doctor_id")
    sos_contacts = user.get("sos_contacts", [])
    location = user.get("location", "")
    conditions = user.get("conditions", [])

    now = datetime.now(timezone.utc)

    def _check(badge_id: str, progress: int, condition: bool):
        """Update badge progress and mark earned if condition met."""
        if badge_id not in badge_map:
            badge_map[badge_id] = {
                "id": badge_id,
                "name": BADGE_DEFS[badge_id]["name"],
                "earned": False,
                "earned_date": None,
                "progress": 0,
                "goal": BADGE_DEFS[badge_id]["goal"],
            }

        b = badge_map[badge_id]
        b["progress"] = min(progress, b["goal"])

        if condition and not b["earned"]:
            b["earned"] = True
            b["earned_date"] = now.strftime("%Y-%m-%d")
            newly_earned.append(badge_id)

    # Evaluate each badge
    _check("first_step", total_recordings, total_recordings >= 1)
    _check("on_fire", streak_current, streak_current >= 7)
    _check("committed", streak_current, streak_current >= 14)
    _check("health_warrior", streak_current, streak_current >= 30)
    _check("iron_voice", streak_current, streak_current >= 60)
    _check("legendary", streak_current, streak_current >= 90)
    _check("weekly_wonder", min(streak_current, 7), streak_current >= 7)
    _check("monthly_master", total_recordings, total_recordings >= 25)
    _check("chatterbox", chatbot_interactions, chatbot_interactions >= 10)
    _check("doctors_pet", 1 if doctor_id else 0, bool(doctor_id))
    _check("safety_first", len(sos_contacts), len(sos_contacts) >= 1)
    _check("personalised", 1 if (location and conditions) else 0, bool(location and conditions))
    _check("data_nerd", dashboard_views, dashboard_views >= 20)

    # Time-based badges
    hour = now.hour
    _check("night_owl", 1 if hour >= 22 else 0, hour >= 22 and total_recordings > 0)
    _check("early_bird", 1 if hour < 7 else 0, hour < 7 and total_recordings > 0)

    # Score-based badges (check sessions)
    try:
        sessions = (
            sb.table("sessions")
            .select("health_score, score_band")
            .eq("patient_id", patient_id)
            .order("timestamp", desc=True)
            .limit(14)
            .execute()
        )

        if sessions.data:
            scores = [s["health_score"] for s in sessions.data]

            # Improving: 7 consecutive improving scores
            improving_count = 0
            for i in range(len(scores) - 1):
                if scores[i] >= scores[i + 1]:
                    improving_count += 1
                else:
                    break
            _check("improving", improving_count, improving_count >= 7)

            # Stable: 14 days in green
            green_count = sum(1 for s in sessions.data if s.get("score_band") == "green")
            _check("stable", green_count, green_count >= 14)
    except Exception:
        pass

    # Doctor-specific badges
    if user["role"] == "doctor":
        try:
            patients = sb.table("users").select("user_id").eq("doctor_id", patient_id).execute()
            patient_count = len(patients.data) if patients.data else 0
            _check("team_player", patient_count, patient_count >= 5)
        except Exception:
            pass

    # Perfect month placeholder
    _check("perfect_month", total_recordings, total_recordings >= 30)

    # Thorough placeholder for doctors
    _check("thorough", 0, False)

    # Save updated badges
    updated_badges = list(badge_map.values())
    sb.table("users").update({"badges": updated_badges}).eq("user_id", patient_id).execute()

    if newly_earned:
        logger.info("Patient %s earned new badges: %s", patient_id, newly_earned)

    return newly_earned
