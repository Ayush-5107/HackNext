"""
Feature extraction — 8 voice biomarkers + MFCCs.
All biomarker values normalized to 0.0–1.0 range.
"""

import json
import logging

try:
    import librosa
    import numpy as np
    FEATURE_LIBS_AVAILABLE = True
except ImportError:
    FEATURE_LIBS_AVAILABLE = False

logger = logging.getLogger("voicediary.features")

BASELINE_PATH = "./data/biomarker_baseline.json"

# Load baseline data
_baseline = None


def _get_baseline() -> dict:
    global _baseline
    if _baseline is None:
        try:
            with open(BASELINE_PATH, "r") as f:
                _baseline = json.load(f)
        except FileNotFoundError:
            logger.warning("Baseline file not found at %s, using defaults", BASELINE_PATH)
            _baseline = {
                "healthy_mfcc_mean": [-200, 100, -30, 20, -10, 8, -5, 4, -3, 2, -1, 1, -0.5]
            }
    return _baseline


def _detect_pauses(y, sr: int) -> dict:
    """Detect pauses in audio using RMS energy."""
    frame_length = int(0.025 * sr)  # 25ms frames
    hop_length = int(0.010 * sr)    # 10ms hops
    rms_threshold = 0.01
    min_pause_duration = 0.15  # seconds

    rms = librosa.feature.rms(y=y, frame_length=frame_length, hop_length=hop_length)[0]

    is_silence = rms < rms_threshold
    pause_frames = 0
    pauses = []
    min_pause_frames = int(min_pause_duration / (hop_length / sr))

    for i, silent in enumerate(is_silence):
        if silent:
            pause_frames += 1
        else:
            if pause_frames >= min_pause_frames:
                pause_duration = pause_frames * (hop_length / sr)
                pauses.append(pause_duration)
            pause_frames = 0

    # Handle trailing pause
    if pause_frames >= min_pause_frames:
        pauses.append(pause_frames * (hop_length / sr))

    count = len(pauses)
    avg_duration = round(sum(pauses) / count, 3) if count > 0 else 0.0

    return {"count": count, "avg_duration": avg_duration}


def extract_features(audio_path: str) -> dict:
    """
    Extract all 8 voice biomarkers and MFCC features from an audio file.
    Returns dict with all feature values normalized 0.0–1.0.
    """
    y, sr = librosa.load(audio_path, sr=16000)
    baseline = _get_baseline()

    # 1. F0 via pyin
    f0, voiced_flag, voiced_probs = librosa.pyin(
        y, fmin=librosa.note_to_hz("C2"), fmax=librosa.note_to_hz("C7"), sr=sr
    )
    f0_voiced = f0[voiced_flag & ~np.isnan(f0)] if f0 is not None else np.array([])

    # 2. TREMOR: std of diff of voiced F0
    if len(f0_voiced) >= 2:
        tremor = float(np.clip(np.std(np.diff(f0_voiced)) / 50.0, 0.0, 1.0))
    else:
        tremor = 0.0

    # 3. BREATHLESSNESS: RMS dips below threshold
    rms = librosa.feature.rms(y=y)[0]
    rms_diff = np.diff(rms)
    dip_count = int(np.sum(rms_diff < -0.02))
    breathlessness = float(np.clip(dip_count / (len(rms) * 10.0), 0.0, 1.0)) if len(rms) > 0 else 0.0

    # 4. PITCH VARIATION: coefficient of variation of F0
    if len(f0_voiced) >= 2:
        f0_mean = np.mean(f0_voiced)
        f0_std = np.std(f0_voiced)
        cov = f0_std / f0_mean if f0_mean > 0 else 0.0
        pitch_variation = float(np.clip(cov / 0.5, 0.0, 1.0))
    else:
        pitch_variation = 0.0

    # 5. SPEECH RATE: deviation from ideal voiced ratio (0.70)
    total_frames = len(voiced_flag) if voiced_flag is not None else 1
    voiced_ratio = np.sum(voiced_flag) / total_frames if total_frames > 0 and voiced_flag is not None else 0.5
    speech_rate = float(np.clip(abs(voiced_ratio - 0.70) / 0.70, 0.0, 1.0))

    # 6. PAUSE SCORE
    pause_info = _detect_pauses(y, sr)
    pause_score = float(np.clip(pause_info["count"] / 10.0, 0.0, 1.0))

    # 7. JITTER: average absolute difference of periods
    if len(f0_voiced) >= 2:
        periods = 1.0 / f0_voiced[f0_voiced > 0]
        if len(periods) >= 2:
            jitter_raw = np.mean(np.abs(np.diff(periods))) / np.mean(periods)
            jitter = float(np.clip(jitter_raw / 0.02, 0.0, 1.0))
        else:
            jitter = 0.0
    else:
        jitter = 0.0

    # 8. SHIMMER: average absolute difference of RMS amplitudes
    rms_frames = librosa.feature.rms(y=y, frame_length=2048, hop_length=512)[0]
    if len(rms_frames) >= 2:
        shimmer_raw = np.mean(np.abs(np.diff(rms_frames))) / np.mean(rms_frames) if np.mean(rms_frames) > 0 else 0.0
        shimmer = float(np.clip(shimmer_raw / 0.1, 0.0, 1.0))
    else:
        shimmer = 0.0

    # 9. MFCCs
    mfccs = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
    mfcc_mean = np.mean(mfccs, axis=1).tolist()
    mfcc_std = np.std(mfccs, axis=1).tolist()

    # 10. MFCC Distance from baseline
    healthy_mfcc = np.array(baseline.get("healthy_mfcc_mean", [0] * 13))
    mfcc_distance = float(np.linalg.norm(np.array(mfcc_mean) - healthy_mfcc))

    # Round all values
    return {
        "tremor": round(tremor, 3),
        "breathlessness": round(breathlessness, 3),
        "pitch_variation": round(pitch_variation, 3),
        "speech_rate": round(speech_rate, 3),
        "pause_score": round(pause_score, 3),
        "pause_count": pause_info["count"],
        "pause_avg_duration": pause_info["avg_duration"],
        "jitter": round(jitter, 3),
        "shimmer": round(shimmer, 3),
        "mfcc_mean": [round(v, 3) for v in mfcc_mean],
        "mfcc_std": [round(v, 3) for v in mfcc_std],
        "mfcc_distance": round(mfcc_distance, 3),
    }
