"""
Stage 1 — Audio Ingestion

Validates uploaded files, loads audio into a standardised format
(16 kHz, mono, float32), and returns an AudioSample.
"""

from __future__ import annotations
import os
from pathlib import Path
from typing import Optional

import librosa
import numpy as np
import soundfile as sf

from .data_classes import AudioSample

ALLOWED_EXTENSIONS = {".wav", ".mp3", ".ogg", ".m4a", ".webm", ".flac"}
TARGET_SR = 16_000  # 16 kHz — standard for speech analysis


class AudioIngestion:
    """Validate, load, and standardise an audio file."""

    def __init__(self, target_sr: int = TARGET_SR):
        self.target_sr = target_sr

    # ── public ───────────────────────────────────
    def ingest(self, file_path: str) -> AudioSample:
        """
        Load an audio file and return a standardised AudioSample.

        Steps:
            1. Validate that the file exists and has an allowed extension.
            2. Load with librosa (resamples to target_sr, converts to mono).
            3. Wrap in an AudioSample dataclass.
        """
        self._validate(file_path)

        original_format = Path(file_path).suffix.lstrip(".").lower()

        # librosa.load returns mono float32 by default
        signal, sr = librosa.load(file_path, sr=self.target_sr, mono=True)
        duration = float(len(signal) / sr)

        return AudioSample(
            file_path=file_path,
            signal=signal,
            sample_rate=sr,
            duration_seconds=duration,
            original_format=original_format,
        )

    def save_standardised(self, sample: AudioSample, output_path: str) -> str:
        """Optionally persist the standardised 16 kHz WAV to disk."""
        sf.write(output_path, sample.signal, sample.sample_rate, subtype="PCM_16")
        return output_path

    # ── private ──────────────────────────────────
    @staticmethod
    def _validate(file_path: str) -> None:
        if not os.path.isfile(file_path):
            raise FileNotFoundError(f"Audio file not found: {file_path}")

        ext = Path(file_path).suffix.lower()
        if ext not in ALLOWED_EXTENSIONS:
            raise ValueError(
                f"Unsupported audio format '{ext}'. "
                f"Allowed: {', '.join(sorted(ALLOWED_EXTENSIONS))}"
            )
