"""
Health score calculator with weighted penalty system and risk flag computation.
"""

try:
    import numpy as np
except ImportError:
    np = None


def compute_health_score(features: dict) -> dict:
    """
    Compute health score (0-100) and disease risk flags from voice biomarkers.
    Returns: {health_score, score_band, risk_flags, alert_flag, alert_reason}
    """
    t = features.get("tremor", 0.0)
    b = features.get("breathlessness", 0.0)
    pv = features.get("pitch_variation", 0.0)
    sr = features.get("speech_rate", 0.0)
    ps = features.get("pause_score", 0.0)
    j = features.get("jitter", 0.0)
    sh = features.get("shimmer", 0.0)
    md = min(features.get("mfcc_distance", 0.0), 50.0) / 50.0  # Normalize to 0-1

    # Weighted penalty
    penalty = (
        t * 20 +
        b * 15 +
        j * 15 +
        sr * 10 +
        ps * 10 +
        pv * 10 +
        sh * 10 +
        md * 10
    )
    health_score = max(0.0, round(100.0 - penalty, 1))

    # Risk flags (all clipped 0-1)
    risk_flags = {
        "parkinson": float(np.clip(0.50 * t + 0.25 * ps + 0.15 * j + 0.10 * sr, 0.0, 1.0)),
        "asthma": float(np.clip(0.55 * b + 0.25 * ps + 0.20 * sr, 0.0, 1.0)),
        "cardiac": float(np.clip(0.50 * b + 0.30 * sr + 0.20 * t, 0.0, 1.0)),
        "depression": float(np.clip(0.40 * (1 - pv) + 0.35 * ps + 0.25 * sr, 0.0, 1.0)),
        "stroke": float(np.clip(0.40 * j + 0.30 * sh + 0.30 * ps, 0.0, 1.0)),
    }

    # Round risk flags
    risk_flags = {k: round(v, 3) for k, v in risk_flags.items()}

    # Alert detection
    alert_flag = any(v > 0.65 for v in risk_flags.values())
    alert_reason = None
    if alert_flag:
        for condition, value in risk_flags.items():
            if value > 0.65:
                alert_reason = condition
                break

    # Score band
    if health_score >= 80:
        score_band = "green"
    elif health_score >= 60:
        score_band = "yellow"
    elif health_score >= 40:
        score_band = "orange"
    else:
        score_band = "red"

    return {
        "health_score": health_score,
        "score_band": score_band,
        "risk_flags": risk_flags,
        "alert_flag": alert_flag,
        "alert_reason": alert_reason,
    }
