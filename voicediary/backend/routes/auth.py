"""
Auth routes — signup, login, refresh, me, onboarding.
All DB calls use Supabase client.
"""

import os
import logging
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from passlib.context import CryptContext

from db.database import get_supabase
from models.schemas import (
    SignupRequest, LoginRequest, OnboardingRequest, TokenResponse, UserResponse
)
from utils.jwt import create_access_token, create_refresh_token, decode_token
from utils.id_gen import generate_user_id
from models.db_models import DEFAULT_BADGES_LIST

logger = logging.getLogger("voicediary.auth")
router = APIRouter()
pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> dict:
    """Decode JWT and return user record from Supabase."""
    payload = decode_token(credentials.credentials)
    if payload is None:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Token missing subject")

    sb = get_supabase()
    result = sb.table("users").select("*").eq("user_id", user_id).execute()

    if not result.data:
        raise HTTPException(status_code=401, detail="User not found")
    return result.data[0]


def _user_to_response(u: dict) -> dict:
    """Convert flat DB row to nested API response shape."""
    return {
        "user_id": u["user_id"],
        "name": u["name"],
        "email": u["email"],
        "role": u["role"],
        "age": u.get("age", 25),
        "location": u.get("location", ""),
        "conditions": u.get("conditions", []),
        "language": u.get("language", "english"),
        "streaks": {
            "current": u.get("streak_current", 0),
            "longest": u.get("streak_longest", 0),
            "last_recorded_date": u.get("last_recorded_date"),
            "freeze_available": u.get("freeze_available", True),
        },
        "badges": u.get("badges", []),
        "engagement": {
            "total_recordings": u.get("total_recordings", 0),
            "chatbot_interactions": u.get("chatbot_interactions", 0),
            "dashboard_views": u.get("dashboard_views", 0),
        },
        "settings": {
            "theme": u.get("theme", "dark"),
            "font_size": u.get("font_size", "medium"),
            "language": u.get("setting_language", "english"),
            "reminder_time": u.get("reminder_time", "08:00"),
        },
        "sos_contacts": u.get("sos_contacts", []),
    }


# ─── SIGNUP ─────────────────────────────────────────────
@router.post("/signup", response_model=TokenResponse)
async def signup(body: SignupRequest):
    sb = get_supabase()

    # Check duplicate email
    existing = sb.table("users").select("user_id").eq("email", body.email).execute()
    if existing.data:
        raise HTTPException(status_code=400, detail="Email already registered")

    user_id = await generate_user_id(sb)
    hashed = pwd_ctx.hash(body.password)

    row = {
        "user_id": user_id,
        "name": body.name,
        "email": body.email,
        "password_hash": hashed,
        "role": body.role,
        "age": body.age,
        "location": body.location,
        "conditions": body.conditions,
        "language": body.language,
        "badges": DEFAULT_BADGES_LIST,
    }

    sb.table("users").insert(row).execute()

    token = create_access_token({"sub": user_id, "role": body.role})
    refresh = create_refresh_token({"sub": user_id})

    user_result = sb.table("users").select("*").eq("user_id", user_id).execute()
    user_data = _user_to_response(user_result.data[0])

    return {
        "token": token,
        "refresh_token": refresh,
        "user_id": user_id,
        "user_data": user_data,
    }


# ─── LOGIN ──────────────────────────────────────────────
@router.post("/login", response_model=TokenResponse)
async def login(body: LoginRequest):
    sb = get_supabase()

    result = sb.table("users").select("*").eq("email", body.email).execute()
    if not result.data:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    user = result.data[0]
    if not pwd_ctx.verify(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": user["user_id"], "role": user["role"]})
    refresh = create_refresh_token({"sub": user["user_id"]})

    return {
        "token": token,
        "refresh_token": refresh,
        "user_id": user["user_id"],
        "user_data": _user_to_response(user),
    }


# ─── REFRESH ────────────────────────────────────────────
@router.post("/refresh")
async def refresh_token(body: dict):
    payload = decode_token(body.get("refresh_token", ""))
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    user_id = payload.get("sub")
    sb = get_supabase()
    result = sb.table("users").select("role").eq("user_id", user_id).execute()
    if not result.data:
        raise HTTPException(status_code=401, detail="User not found")

    role = result.data[0]["role"]
    new_token = create_access_token({"sub": user_id, "role": role})
    return {"token": new_token}


# ─── ME ─────────────────────────────────────────────────
@router.get("/me")
async def me(user: dict = Depends(get_current_user)):
    return _user_to_response(user)


# ─── ONBOARDING ─────────────────────────────────────────
@router.put("/onboarding")
async def onboarding(body: OnboardingRequest, user: dict = Depends(get_current_user)):
    sb = get_supabase()

    updates = {
        "name": body.name or user["name"],
        "age": body.age or user.get("age", 25),
        "location": body.location or user.get("location", ""),
        "conditions": body.conditions if body.conditions is not None else user.get("conditions", []),
        "language": body.language or user.get("language", "english"),
    }

    sb.table("users").update(updates).eq("user_id", user["user_id"]).execute()

    updated = sb.table("users").select("*").eq("user_id", user["user_id"]).execute()
    return _user_to_response(updated.data[0])
