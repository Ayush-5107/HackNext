"""
LLM service — calls Ollama (or configurable endpoint) with hardcoded fallbacks.
LLM failure never crashes the pipeline.
"""

import logging
import os

import httpx
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger("voicediary.llm")

OLLAMA_URL = os.getenv("LLM_ENDPOINT", "http://localhost:11434/api/generate")
MODEL = os.getenv("LLM_MODEL", "mistral")

SCRIPT_FALLBACKS = {
    "english": "The morning light dances on still water. Breathe in the calm and speak your truth.",
    "hindi": "सूरज की पहली किरण मन को शांत करती है। अपनी आवाज़ में सच्चाई लाओ।",
    "marathi": "सकाळची शांतता मनाला स्पर्श करते। आपल्या आवाजात सत्य असू द्या।",
}

ADVICE_FALLBACKS = {
    "parkinson": "Your voice analysis shows some tremor variations. Stay hydrated, practice gentle vocal exercises daily, and consider scheduling a check-up with your neurologist. Keep recording — tracking is powerful!",
    "asthma": "Your breathing patterns show some changes. Practice deep breathing exercises, keep your inhaler nearby, and avoid dusty environments. Stay consistent with recordings to track improvement.",
    "cardiac": "Your voice metrics suggest some cardiovascular stress. Maintain regular light exercise, monitor your heart rate, and ensure you're getting quality sleep. Consult your cardiologist if symptoms persist.",
    "depression": "Your vocal patterns indicate low energy. Try spending time outdoors, maintain social connections, and keep a gratitude journal. Consider speaking with a counselor — your mental health matters.",
    "stroke": "Some irregular vocal patterns were detected. Stay active with gentle exercises, maintain blood pressure monitoring, and ensure regular medical check-ups. Early detection through voice tracking is a great step.",
    "default": "Your voice health is looking good! Continue your daily recordings, stay hydrated, get enough rest, and practice gentle vocal warm-ups. Consistency is the key to better insights.",
}


async def _call_llm(prompt: str) -> str:
    """Make a call to the LLM endpoint. Returns empty string on failure."""
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                OLLAMA_URL,
                json={
                    "model": MODEL,
                    "prompt": prompt,
                    "stream": False,
                },
            )
            if response.status_code == 200:
                data = response.json()
                return data.get("response", "").strip()
            else:
                logger.warning("LLM returned status %d", response.status_code)
                return ""
    except Exception as exc:
        logger.warning("LLM call failed: %s", exc)
        return ""


async def generate_script(language: str) -> str:
    """Generate a reading script for voice recording."""
    prompt = (
        f"Generate a short, calming reading script in {language} for a voice health recording. "
        f"It should be 2-3 sentences, peaceful, and easy to read aloud. "
        f"Do not include instructions or labels, just the script text."
    )
    result = await _call_llm(prompt)
    if result:
        return result
    return SCRIPT_FALLBACKS.get(language, SCRIPT_FALLBACKS["english"])


async def generate_advice(
    health_score: float, risk_flags: dict, patient_name: str
) -> str:
    """Generate personalized health advice based on voice analysis results."""
    # Find top risk
    top_risk = "default"
    top_val = 0.0
    for condition, val in risk_flags.items():
        if val > top_val:
            top_val = val
            top_risk = condition

    prompt = (
        f"You are a warm, supportive health assistant. A patient named {patient_name} "
        f"has a voice health score of {health_score}/100. Their highest risk indicator is "
        f"'{top_risk}' at {top_val:.2f}. "
        f"Give 3 short, warm, actionable health tips in under 100 words. "
        f"Do NOT diagnose. Be encouraging and supportive."
    )

    result = await _call_llm(prompt)
    if result:
        return result
    return ADVICE_FALLBACKS.get(top_risk, ADVICE_FALLBACKS["default"])


async def chatbot_response(message: str, role: str, context: dict) -> str:
    """Generate a chatbot response based on role and health context."""
    health_score = context.get("health_score", 0)
    score_band = context.get("score_band", "green")
    risk_flags = context.get("risk_flags", {})

    if role == "doctor":
        system_prompt = (
            f"You are a clinical voice health AI assistant for a doctor. "
            f"Patient context: health score {health_score}/100, band: {score_band}, "
            f"risk flags: {risk_flags}. "
            f"Be clinical, concise, data-driven. Keep response under 80 words. "
            f"Provide professional medical communication."
        )
    else:
        system_prompt = (
            f"You are a warm, friendly voice health assistant for a patient. "
            f"Their health score is {health_score}/100, band: {score_band}. "
            f"Be warm, simple, supportive. NEVER diagnose. Keep response under 80 words. "
            f"Encourage healthy habits and consistent recording."
        )

    prompt = f"{system_prompt}\n\nUser message: {message}\n\nAssistant:"

    result = await _call_llm(prompt)
    if result:
        return result

    # Fallback
    if role == "doctor":
        return (
            "I can help you analyze patient voice data. Based on the current recordings, "
            "I'd recommend reviewing the biomarker trends and scheduling a follow-up "
            "if alert patterns persist."
        )
    return (
        "Thank you for your question! Keep up your daily recordings — consistency helps "
        "me give you better insights. Stay hydrated and practice gentle breathing exercises. "
        "If you have health concerns, please consult your doctor."
    )
