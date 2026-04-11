"""
Stage 3 — Vocal Feature Extraction

Extracts 13+ biomarker features from cleaned audio and packs them
into a VocalFeatures dataclass.
"""

from __future__ import annotations

import librosa
import numpy as np

from .data_classes import CleanedAudio, VocalFeatures


class VocalFeatureExtractor:
    """Extract all vocal biomarkers from a cleaned audio signal."""

    def extract(self, audio: CleanedAudio) -> VocalFeatures:
        y = audio.signal
        sr = audio.sample_rate

        features = VocalFeatures(total_duration_sec=audio.duration_seconds)

        # ── Pitch (F0) via pYIN ──────────────────
        f0, voiced_flag, voiced_prob = librosa.pyin(
            y, fmin=librosa.note_to_hz("C2"), fmax=librosa.note_to_hz("C7")
        )
        valid_f0 = f0[~np.isnan(f0)] if f0 is not None else np.array([])

        if len(valid_f0) > 1:
            features.mean_pitch_hz = float(np.mean(valid_f0))
            features.pitch_std_hz = float(np.std(valid_f0))

            # Jitter — mean absolute F0 perturbation / mean F0  (%)
            features.jitter_percent = float(
                np.mean(np.abs(np.diff(valid_f0))) / np.mean(valid_f0) * 100
            )

        # ── STFT / RMS ──────────────────────────
        S = np.abs(librosa.stft(y))
        rms = librosa.feature.rms(S=S)[0]

        # Shimmer — mean absolute amplitude perturbation / mean RMS  (%)
        if len(rms) > 1:
            features.shimmer_percent = float(
                np.mean(np.abs(np.diff(rms))) / (np.mean(rms) + 1e-9) * 100
            )

        # Mean energy (dB)
        mean_rms = float(np.mean(rms)) + 1e-9
        features.mean_energy_db = float(20 * np.log10(mean_rms))

        # ── Harmonics-to-Noise Ratio (HNR) ──────
        features.hnr_db = self._compute_hnr(y, sr)

        # ── Temporal: speech segments, pauses ────
        intervals = librosa.effects.split(y, top_db=25)
        if len(intervals) > 0:
            phrase_lengths = [(end - start) / sr for start, end in intervals]
            speaking_duration = sum(phrase_lengths)
            pause_duration = audio.duration_seconds - speaking_duration

            features.phrase_count = len(intervals)
            features.mean_phrase_length_sec = float(np.mean(phrase_lengths))
            features.pause_duration_sec = float(max(0, pause_duration))
            features.pause_ratio = float(
                pause_duration / (audio.duration_seconds + 1e-9)
            )

            # Speech rate — syllable-like peaks in RMS envelope
            try:
                peaks = librosa.util.peak_pick(
                    rms, pre_max=3, post_max=3,
                    pre_avg=3, post_avg=5, delta=0.5, wait=10,
                )
                features.speech_rate = float(
                    len(peaks) / (speaking_duration + 1e-9)
                )
            except Exception:
                features.speech_rate = 0.0

        # ── Spectral centroid ────────────────────
        sc = librosa.feature.spectral_centroid(y=y, sr=sr)[0]
        features.spectral_centroid_hz = float(np.mean(sc))

        # ── MFCCs (13 coefficients) ──────────────
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
        features.mfcc_means = [float(m) for m in np.mean(mfcc, axis=1)]
        features.mfcc_stds = [float(s) for s in np.std(mfcc, axis=1)]

        return features

    # ── helpers ───────────────────────────────────
    @staticmethod
    def _compute_hnr(y: np.ndarray, sr: int) -> float:
        """
        Estimate Harmonics-to-Noise Ratio via autocorrelation.
        Higher HNR = cleaner voice; low HNR = breathy / noisy.
        """
        try:
            autocorr = np.correlate(y, y, mode="full")
            autocorr = autocorr[len(autocorr) // 2:]
            # Look in plausible pitch range 75-500 Hz
            min_lag = sr // 500
            max_lag = sr // 75
            if max_lag > len(autocorr):
                max_lag = len(autocorr) - 1
            peak = np.max(autocorr[min_lag:max_lag])
            r0 = autocorr[0]
            if peak > 0 and r0 > peak:
                hnr = 10 * np.log10(peak / (r0 - peak + 1e-9))
                return float(hnr)
        except Exception:
            pass
        return 0.0
