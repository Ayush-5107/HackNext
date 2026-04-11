"""
Chatbot routes — rewritten for Supabase.
"""

import os
import uuid
import logging
from datetime import datetime, timezone
from fastapi import APIRouter, Depends
import httpx

from db.database import get_supabase
from routes.auth import get_current_user

logger = logging.getLogger("voicediary.chat")
router = APIRouter()

N8N_WEBHOOK_BASE = os.getenv("N8N_WEBHOOK_BASE", "http://localhost:5678/webhook")


@router.post("/message")
async def send_message(body: dict, user: dict = Depends(get_current_user)):
    sb = get_supabase()

    message = body.get("message", "").strip()
    thread_id = body.get("thread_id") or str(uuid.uuid4())[:8]
    patient_id = body.get("context_patient_id", user["user_id"])

    if not message:
        return {"reply": "Please send a message.", "thread_id": thread_id}

    # Save user message
    sb.table("chat_messages").insert({
        "thread_id": thread_id,
        "sender_id": user["user_id"],
        "sender_role": user["role"],
        "message": message,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }).execute()

    # Try n8n webhook first
    reply = None
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(
                f"{N8N_WEBHOOK_BASE}/voicediary-chat",
                json={
                    "message": message,
                    "patient_id": patient_id,
                    "thread_id": thread_id,
                    "role": user["role"],
                },
            )
            if resp.status_code == 200:
                data = resp.json()
                reply = data.get("reply") or data.get("response")
    except Exception as exc:
        logger.info("n8n chat webhook unavailable: %s", exc)

    # Fallback to direct LLM
    if not reply:
        try:
            from services.llm_service import chat_completion
            # Get recent context
            history = (
                sb.table("chat_messages")
                .select("sender_role, message")
                .eq("thread_id", thread_id)
                .order("timestamp", desc=True)
                .limit(6)
                .execute()
            )
            context = list(reversed(history.data)) if history.data else []
            reply = await chat_completion(message, context, patient_id)
        except Exception as exc:
            logger.warning("LLM chat failed: %s", exc)
            reply = _fallback_reply(message)

    # Save bot reply
    sb.table("chat_messages").insert({
        "thread_id": thread_id,
        "sender_id": "bot",
        "sender_role": "bot",
        "message": reply,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }).execute()

    # Increment chatbot interactions
    try:
        current = sb.table("users").select("chatbot_interactions").eq("user_id", user["user_id"]).execute()
        count = (current.data[0].get("chatbot_interactions", 0) + 1) if current.data else 1
        sb.table("users").update({"chatbot_interactions": count}).eq("user_id", user["user_id"]).execute()
    except Exception:
        pass

    return {"reply": reply, "thread_id": thread_id}


@router.get("/history/{thread_id}")
async def get_history(thread_id: str, user: dict = Depends(get_current_user)):
    sb = get_supabase()
    result = (
        sb.table("chat_messages")
        .select("*")
        .eq("thread_id", thread_id)
        .order("timestamp")
        .execute()
    )
    return result.data or []


def _fallback_reply(message: str) -> str:
    msg_lower = message.lower()
    if any(w in msg_lower for w in ["score", "health", "result"]):
        return "Your health score is calculated from 8 voice biomarkers. Keep recording daily for the most accurate trends!"
    if any(w in msg_lower for w in ["parkinson", "tremor", "shake"]):
        return "Voice tremor analysis helps detect early Parkinson's indicators. Consult your neurologist for clinical assessment."
    if any(w in msg_lower for w in ["asthma", "breath", "wheeze"]):
        return "Breathlessness patterns in your voice may indicate respiratory issues. Monitor and consult your pulmonologist."
    if any(w in msg_lower for w in ["depress", "sad", "mood"]):
        return "Low pitch variation can indicate emotional changes. Staying connected with loved ones and professionals helps."
    return "I'm here to help with your voice health questions. Try asking about your health score, biomarkers, or specific conditions!"
