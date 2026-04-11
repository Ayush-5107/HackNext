"""
Settings routes — rewritten for Supabase.
"""

from fastapi import APIRouter, Depends
from db.database import get_supabase
from routes.auth import get_current_user

router = APIRouter()


@router.put("/update")
async def update_settings(body: dict, user: dict = Depends(get_current_user)):
    sb = get_supabase()

    updates = {}
    if "theme" in body:
        updates["theme"] = body["theme"]
    if "font_size" in body:
        updates["font_size"] = body["font_size"]
    if "language" in body:
        updates["setting_language"] = body["language"]
    if "reminder_time" in body:
        updates["reminder_time"] = body["reminder_time"]

    if updates:
        sb.table("users").update(updates).eq("user_id", user["user_id"]).execute()

    return {"message": "Settings updated"}


@router.put("/sos")
async def update_sos(body: dict, user: dict = Depends(get_current_user)):
    sb = get_supabase()

    contacts = body.get("contacts", [])
    sb.table("users").update({"sos_contacts": contacts}).eq("user_id", user["user_id"]).execute()

    return {"message": "SOS contacts updated", "contacts": contacts}


@router.patch("/update")
async def patch_settings(body: dict, user: dict = Depends(get_current_user)):
    """Fire-and-forget endpoint for engagement tracking."""
    sb = get_supabase()
    current = sb.table("users").select("dashboard_views").eq("user_id", user["user_id"]).execute()
    views = (current.data[0].get("dashboard_views", 0) + 1) if current.data else 1
    sb.table("users").update({"dashboard_views": views}).eq("user_id", user["user_id"]).execute()
    return {"message": "ok"}
