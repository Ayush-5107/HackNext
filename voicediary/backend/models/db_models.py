"""
MongoDB document shape helpers.
Defines default structures and document constructors for users and sessions.
"""

from datetime import datetime, timezone


DEFAULT_BADGES_LIST: list[dict] = [
    {"id": "first_step",     "name": "First Step",     "earned": False, "earned_date": None, "progress": 0, "goal": 1},
    {"id": "on_fire",        "name": "On Fire",        "earned": False, "earned_date": None, "progress": 0, "goal": 7},
    {"id": "committed",      "name": "Committed",      "earned": False, "earned_date": None, "progress": 0, "goal": 14},
    {"id": "health_warrior", "name": "Health Warrior",  "earned": False, "earned_date": None, "progress": 0, "goal": 30},
    {"id": "iron_voice",     "name": "Iron Voice",     "earned": False, "earned_date": None, "progress": 0, "goal": 60},
    {"id": "legendary",      "name": "Legendary",      "earned": False, "earned_date": None, "progress": 0, "goal": 90},
    {"id": "weekly_wonder",  "name": "Weekly Wonder",  "earned": False, "earned_date": None, "progress": 0, "goal": 7},
    {"id": "monthly_master", "name": "Monthly Master", "earned": False, "earned_date": None, "progress": 0, "goal": 25},
    {"id": "perfect_month",  "name": "Perfect Month",  "earned": False, "earned_date": None, "progress": 0, "goal": 30},
    {"id": "chatterbox",     "name": "Chatterbox",     "earned": False, "earned_date": None, "progress": 0, "goal": 10},
    {"id": "doctors_pet",    "name": "Doctor's Pet",   "earned": False, "earned_date": None, "progress": 0, "goal": 1},
    {"id": "safety_first",   "name": "Safety First",   "earned": False, "earned_date": None, "progress": 0, "goal": 1},
    {"id": "personalised",   "name": "Personalised",   "earned": False, "earned_date": None, "progress": 0, "goal": 1},
    {"id": "night_owl",      "name": "Night Owl",      "earned": False, "earned_date": None, "progress": 0, "goal": 1},
    {"id": "early_bird",     "name": "Early Bird",     "earned": False, "earned_date": None, "progress": 0, "goal": 1},
    {"id": "data_nerd",      "name": "Data Nerd",      "earned": False, "earned_date": None, "progress": 0, "goal": 20},
    {"id": "improving",      "name": "Improving",      "earned": False, "earned_date": None, "progress": 0, "goal": 7},
    {"id": "stable",         "name": "Stable",         "earned": False, "earned_date": None, "progress": 0, "goal": 14},
    {"id": "team_player",    "name": "Team Player",    "earned": False, "earned_date": None, "progress": 0, "goal": 5},
    {"id": "thorough",       "name": "Thorough",       "earned": False, "earned_date": None, "progress": 0, "goal": 1},
]


DEFAULT_STREAKS_DICT: dict = {
    "current": 0,
    "longest": 0,
    "last_recorded_date": None,
    "freeze_available": True,
    "freeze_used_this_week": False,
}


DEFAULT_ENGAGEMENT_DICT: dict = {
    "total_recordings": 0,
    "chatbot_interactions": 0,
    "dashboard_views": 0,
}


DEFAULT_SETTINGS_DICT: dict = {
    "theme": "dark",
    "font_size": "medium",
    "language": "english",
    "reminder_time": "08:00",
}


def new_user_document(signup_data: dict, hashed_password: str, user_id: str) -> dict:
    """Construct a full user document for MongoDB insertion."""
    import copy

    return {
        "user_id": user_id,
        "name": signup_data.get("name", ""),
        "email": signup_data.get("email", "").lower().strip(),
        "password": hashed_password,
        "role": signup_data.get("role", "patient"),
        "age": signup_data.get("age", 0),
        "location": signup_data.get("location", ""),
        "conditions": signup_data.get("conditions", []),
        "language": signup_data.get("language", "english"),
        "badges": copy.deepcopy(DEFAULT_BADGES_LIST),
        "streaks": copy.deepcopy(DEFAULT_STREAKS_DICT),
        "engagement": copy.deepcopy(DEFAULT_ENGAGEMENT_DICT),
        "settings": copy.deepcopy(DEFAULT_SETTINGS_DICT),
        "sos_contacts": [],
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }


def new_session_document(
    patient_id: str,
    audio_path: str,
    script_used: str,
    duration: float,
    session_id: str,
) -> dict:
    """Construct a session document for MongoDB insertion."""
    return {
        "session_id": session_id,
        "patient_id": patient_id,
        "audio_path": audio_path,
        "script_used": script_used,
        "duration": round(duration, 2),
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "status": "processing",
        "health_score": None,
        "score_band": None,
        "risk_flags": {},
        "alert_flag": False,
        "alert_reason": None,
        "features": {},
        "anomaly_score": None,
        "advice_text": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
