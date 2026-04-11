"""
Isolation Forest ML model wrapper for anomaly detection.
Gracefully handles missing model file.
"""

import logging
import os

try:
    import joblib
    import numpy as np
    from sklearn.ensemble import IsolationForest
    ML_LIBS_AVAILABLE = True
except ImportError:
    ML_LIBS_AVAILABLE = False

logger = logging.getLogger("voicediary.ml")

MODEL_PATH = "./saved_models/isolation_forest.pkl"


def get_feature_vector(features: dict):
    """Convert feature dict to 8-dimensional numpy vector for ML model."""
    mfcc_dist = min(features.get("mfcc_distance", 0.0), 50.0) / 50.0
    vector = np.array([
        features.get("tremor", 0.0),
        features.get("breathlessness", 0.0),
        features.get("pitch_variation", 0.0),
        features.get("speech_rate", 0.0),
        features.get("pause_score", 0.0),
        features.get("jitter", 0.0),
        features.get("shimmer", 0.0),
        mfcc_dist,
    ]).reshape(1, 8)
    return vector


def train_and_save(training_features: list[dict]) -> None:
    """Train an Isolation Forest model and save to disk."""
    vectors = np.vstack([get_feature_vector(f) for f in training_features])

    model = IsolationForest(contamination=0.1, random_state=42)
    model.fit(vectors)

    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    logger.info("Isolation Forest model saved to %s (%d samples)", MODEL_PATH, len(vectors))


def predict_anomaly(features: dict) -> float:
    """
    Predict anomaly score using the trained Isolation Forest model.
    Returns float rounded to 4 decimals. Negative = anomalous, Positive = normal.
    Returns 0.0 if model file is missing (graceful fallback).
    """
    if not os.path.exists(MODEL_PATH):
        logger.warning("Model file not found at %s — returning anomaly_score=0.0", MODEL_PATH)
        return 0.0

    try:
        model = joblib.load(MODEL_PATH)
        vector = get_feature_vector(features)
        score = model.score_samples(vector)[0]
        return round(float(score), 4)
    except Exception as exc:
        logger.error("Anomaly prediction failed: %s — returning 0.0", exc)
        return 0.0
