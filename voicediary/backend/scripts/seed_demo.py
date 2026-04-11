"""
Seed demo data into Supabase.
Creates a demo patient with 7 days of escalating Parkinson's risk sessions.
"""

import os
import sys
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext

# Add parent dir so we can import our modules
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env"))

from db.database import get_supabase
from models.db_models import DEFAULT_BADGES_LIST

pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")

DEMO_USER_ID = "DEMO01"
DEMO_EMAIL = "demo@voicediary.app"
DEMO_PASSWORD = "demo1234"


def seed():
    sb = get_supabase()
    print("🌱 Seeding VoiceDiary demo data into Supabase...")

    # Delete existing demo data
    sb.table("sessions").delete().eq("patient_id", DEMO_USER_ID).execute()
    sb.table("chat_messages").delete().eq("sender_id", DEMO_USER_ID).execute()
    sb.table("users").delete().eq("user_id", DEMO_USER_ID).execute()

    # --- Create demo patient ---
    badges = []
    for b in DEFAULT_BADGES_LIST:
        badge = dict(b)
        if badge["id"] in ("first_step", "on_fire", "weekly_wonder", "personalised"):
            badge["earned"] = True
            badge["earned_date"] = datetime.now(timezone.utc).strftime("%Y-%m-%d")
            badge["progress"] = badge["goal"]
        badges.append(badge)

    user_row = {
        "user_id": DEMO_USER_ID,
        "name": "Arjun Sharma",
        "email": DEMO_EMAIL,
        "password_hash": pwd_ctx.hash(DEMO_PASSWORD),
        "role": "patient",
        "age": 58,
        "location": "Mumbai, India",
        "conditions": ["Parkinson's"],
        "language": "english",
        "streak_current": 7,
        "streak_longest": 7,
        "last_recorded_date": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "freeze_available": True,
        "badges": badges,
        "total_recordings": 7,
        "chatbot_interactions": 3,
        "dashboard_views": 12,
        "theme": "dark",
        "font_size": "medium",
        "setting_language": "english",
        "reminder_time": "08:00",
        "sos_contacts": [
            {"name": "Dr. Patel", "phone": "+91-9876543210"},
            {"name": "Priya Sharma", "phone": "+91-9876543211"},
        ],
    }

    sb.table("users").insert(user_row).execute()
    print(f"  ✅ Created demo patient: {DEMO_EMAIL} / {DEMO_PASSWORD} (ID: {DEMO_USER_ID})")

    # --- Create 7 sessions with escalating risk ---
    session_configs = [
        {"day": -7, "score": 82, "band": "green",  "parkinson": 0.10, "tremor": 0.05},
        {"day": -6, "score": 78, "band": "yellow", "parkinson": 0.18, "tremor": 0.08},
        {"day": -5, "score": 74, "band": "yellow", "parkinson": 0.25, "tremor": 0.12},
        {"day": -4, "score": 69, "band": "yellow", "parkinson": 0.35, "tremor": 0.18},
        {"day": -3, "score": 62, "band": "orange", "parkinson": 0.48, "tremor": 0.25},
        {"day": -2, "score": 55, "band": "orange", "parkinson": 0.60, "tremor": 0.33},
        {"day": -1, "score": 51, "band": "orange", "parkinson": 0.72, "tremor": 0.40},
    ]

    for cfg in session_configs:
        ts = (datetime.now(timezone.utc) + timedelta(days=cfg["day"])).isoformat()
        session_id = str(uuid.uuid4())[:12].replace("-", "").upper()

        session_row = {
            "session_id": session_id,
            "patient_id": DEMO_USER_ID,
            "timestamp": ts,
            "health_score": cfg["score"],
            "score_band": cfg["band"],
            "risk_flags": {
                "parkinson": round(cfg["parkinson"], 2),
                "asthma": round(0.05 + cfg["day"] * -0.01, 2),
                "cardiac": round(0.08 + cfg["day"] * -0.005, 2),
                "depression": round(0.12 + cfg["day"] * -0.01, 2),
                "stroke": 0.03,
            },
            "alert_flag": cfg["parkinson"] > 0.65,
            "features": {
                "tremor": cfg["tremor"],
                "breathlessness": round(0.05 + cfg["day"] * -0.005, 3),
                "pitch_variation": round(0.35 - cfg["day"] * 0.02, 3),
                "speech_rate": round(0.45 + cfg["day"] * -0.01, 3),
                "pause_score": round(0.15 + cfg["day"] * -0.015, 3),
                "pause_count": 3 + abs(cfg["day"]),
                "pause_avg_duration": round(0.3 + abs(cfg["day"]) * 0.05, 3),
                "jitter": round(0.008 + cfg["day"] * -0.001, 4),
                "shimmer": round(0.03 + cfg["day"] * -0.003, 4),
                "mfcc_mean": [0.1] * 13,
                "mfcc_std": [0.05] * 13,
                "mfcc_distance": round(0.15 + cfg["day"] * -0.02, 3),
            },
            "advice_text": f"Your health score is {cfg['score']}. {'Monitor Parkinson-related indicators closely.' if cfg['parkinson'] > 0.3 else 'Continue daily recordings for best tracking.'}",
            "anomaly_score": round(cfg["parkinson"] * 0.8, 2),
            "script_used": "The morning light dances on still water.",
        }

        sb.table("sessions").insert(session_row).execute()
        print(f"  ✅ Session Day {cfg['day']}: Score {cfg['score']}, Parkinson Risk {cfg['parkinson']:.0%}")

    print("\n🎉 Demo data seeded successfully!")
    print(f"   Login: {DEMO_EMAIL} / {DEMO_PASSWORD}")
    print(f"   Patient ID: {DEMO_USER_ID}")


if __name__ == "__main__":
    seed()
