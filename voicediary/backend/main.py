"""
VoiceDiary Backend — FastAPI Entry Point
AI-powered voice biomarker disease tracking system
"""

import os
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.auth import router as auth_router
from routes.recording import router as recording_router
from routes.analyze import router as analyze_router
from routes.advice import router as advice_router
from routes.chatbot import router as chatbot_router
from routes.doctor import router as doctor_router
from routes.badges import router as badges_router
from routes.settings import router as settings_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("voicediary")

app = FastAPI(
    title="VoiceDiary API",
    description="AI-powered voice biomarker disease tracking system",
    version="2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/auth", tags=["Auth"])
app.include_router(recording_router, prefix="/recording", tags=["Recording"])
app.include_router(analyze_router, prefix="/analyze", tags=["Analysis"])
app.include_router(advice_router, prefix="/advice", tags=["Advice"])
app.include_router(chatbot_router, prefix="/chat", tags=["Chatbot"])
app.include_router(doctor_router, prefix="/doctor", tags=["Doctor"])
app.include_router(badges_router, prefix="/badges", tags=["Badges"])
app.include_router(settings_router, prefix="/settings", tags=["Settings"])


@app.get("/health")
async def health_check():
    return {"status": "ok", "version": "2.0"}


@app.on_event("startup")
async def startup_event():
    model_path = "./saved_models/isolation_forest.pkl"
    if os.path.exists(model_path):
        logger.info("Isolation Forest model found at %s", model_path)
    else:
        logger.warning(
            "Isolation Forest model NOT found at %s — anomaly detection will return 0.0",
            model_path,
        )

    os.makedirs("./uploads", exist_ok=True)
    os.makedirs("./saved_models", exist_ok=True)
    logger.info("VoiceDiary API v2.0 started successfully")
