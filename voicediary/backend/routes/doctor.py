"""
Doctor routes — rewritten for Supabase.
"""

import logging
from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import JSONResponse
from db.database import get_supabase
from routes.auth import get_current_user

logger = logging.getLogger("voicediary.doctor")
router = APIRouter()


@router.get("/patients")
async def get_patients(user: dict = Depends(get_current_user)):
    if user["role"] != "doctor":
        raise HTTPException(status_code=403, detail="Doctor access only")

    sb = get_supabase()
    patients = (
        sb.table("users")
        .select("user_id, name")
        .eq("doctor_id", user["user_id"])
        .execute()
    )

    result = []
    for p in patients.data or []:
        # Get latest session
        latest = (
            sb.table("sessions")
            .select("health_score, score_band, alert_flag, timestamp")
            .eq("patient_id", p["user_id"])
            .order("timestamp", desc=True)
            .limit(3)
            .execute()
        )

        score = 0
        alert = False
        trend = "stable"

        if latest.data:
            score = latest.data[0].get("health_score", 0)
            alert = latest.data[0].get("alert_flag", False)

            if len(latest.data) >= 2:
                if latest.data[0]["health_score"] > latest.data[1]["health_score"] + 3:
                    trend = "improving"
                elif latest.data[0]["health_score"] < latest.data[1]["health_score"] - 3:
                    trend = "declining"

        result.append({
            "patient_id": p["user_id"],
            "name": p["name"],
            "latest_score": score,
            "alert": alert,
            "trend": trend,
        })

    return result


@router.post("/add-patient")
async def add_patient(body: dict, user: dict = Depends(get_current_user)):
    if user["role"] != "doctor":
        raise HTTPException(status_code=403, detail="Doctor access only")

    patient_uid = body.get("patient_uid", "").strip().upper()
    if not patient_uid:
        raise HTTPException(status_code=400, detail="Patient UID required")

    sb = get_supabase()

    patient = sb.table("users").select("user_id, role, doctor_id").eq("user_id", patient_uid).execute()
    if not patient.data:
        raise HTTPException(status_code=404, detail="Patient not found")

    p = patient.data[0]
    if p["role"] != "patient":
        raise HTTPException(status_code=400, detail="That user is not a patient")
    if p.get("doctor_id") and p["doctor_id"] != user["user_id"]:
        raise HTTPException(status_code=400, detail="Patient already linked to another doctor")

    sb.table("users").update({"doctor_id": user["user_id"]}).eq("user_id", patient_uid).execute()

    return {"message": f"Patient {patient_uid} linked successfully"}


@router.get("/patient/{patient_id}")
async def get_patient_detail(patient_id: str, days: int = 30, user: dict = Depends(get_current_user)):
    if user["role"] != "doctor":
        raise HTTPException(status_code=403, detail="Doctor access only")

    sb = get_supabase()

    patient = sb.table("users").select("*").eq("user_id", patient_id).execute()
    if not patient.data:
        raise HTTPException(status_code=404, detail="Patient not found")

    if patient.data[0].get("doctor_id") != user["user_id"]:
        raise HTTPException(status_code=403, detail="Patient not linked to you")

    sessions = (
        sb.table("sessions")
        .select("*")
        .eq("patient_id", patient_id)
        .order("timestamp", desc=True)
        .limit(days)
        .execute()
    )

    from routes.auth import _user_to_response
    return {
        "patient_data": _user_to_response(patient.data[0]),
        "sessions": sessions.data or [],
    }


@router.get("/patient/{patient_id}/export")
async def export_patient_data(patient_id: str, user: dict = Depends(get_current_user)):
    if user["role"] != "doctor":
        raise HTTPException(status_code=403, detail="Doctor access only")

    sb = get_supabase()

    sessions = (
        sb.table("sessions")
        .select("*")
        .eq("patient_id", patient_id)
        .order("timestamp", desc=True)
        .execute()
    )

    return JSONResponse(
        content=sessions.data or [],
        headers={"Content-Disposition": f"attachment; filename=patient_{patient_id}_export.json"},
    )
