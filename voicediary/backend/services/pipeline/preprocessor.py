"""
Stage 2 — Audio Preprocessing

Noise reduction, silence trimming, and amplitude normalisation.
"""

from __future__ import annotations

import warnings

import librosa
import numpy as np
import noisereduce as nr

from .data_classes import AudioSample, CleanedAudio


class AudioPreprocessor:
    """Clean raw audio to improve biomarker extraction quality."""

    def __init__(
        self,
        trim_top_db: float = 25.0,
        min_duration_sec: float = 0.1,
    ):
        self.trim_top_db = trim_top_db
        self.min_duration_sec = min_duration_sec

    def process(self, sample: AudioSample) -> CleanedAudio:
        """
        Full preprocessing pipeline:
            1. Trim leading/trailing silence
            2. Reduce background noise
            3. Normalise amplitude to [-1, 1]
        """
        y = sample.signal.copy()
        sr = sample.sample_rate

        # ── 1. Silence trimming ──────────────────
        trimmed = True
        y_trimmed, _ = librosa.effects.trim(y, top_db=self.trim_top_db)
        if len(y_trimmed) < sr * self.min_duration_sec:
            # File is nearly empty after trimming — fall back to original
            y_trimmed = y
            trimmed = False

        # ── 2. Noise reduction ───────────────────
        noise_reduced = True
        try:
            with warnings.catch_warnings():
                warnings.simplefilter("ignore", RuntimeWarning)
                y_denoised = nr.reduce_noise(y=y_trimmed, sr=sr)
        except Exception:
            y_denoised = y_trimmed
            noise_reduced = False

        # ── 2b. Sanitise: replace NaN / Inf with 0 ──
        if not np.all(np.isfinite(y_denoised)):
            y_denoised = np.nan_to_num(y_denoised, nan=0.0, posinf=0.0, neginf=0.0)

        # ── 3. Normalisation ─────────────────────
        # Guard against all-zero signal after sanitisation
        if np.max(np.abs(y_denoised)) < 1e-10:
            y_norm = y_denoised
        else:
            y_norm = librosa.util.normalize(y_denoised)

        duration = float(len(y_norm) / sr)

        return CleanedAudio(
            signal=y_norm,
            sample_rate=sr,
            duration_seconds=duration,
            noise_reduced=noise_reduced,
            silence_trimmed=trimmed,
            normalized=True,
        )
