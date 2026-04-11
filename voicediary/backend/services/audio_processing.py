"""
Audio preprocessing pipeline.
Handles noise reduction, resampling, normalization, silence trimming.
Supports webm, wav, mp4, ogg input formats.
"""

import logging
import os
import tempfile

try:
    import librosa
    import noisereduce as nr
    import numpy as np
    import soundfile as sf
    AUDIO_LIBS_AVAILABLE = True
except ImportError:
    AUDIO_LIBS_AVAILABLE = False

logger = logging.getLogger("voicediary.audio")

TARGET_SR = 16000


def preprocess_audio(input_path: str, output_path: str) -> dict:
    """
    Full audio preprocessing pipeline.
    Returns dict with sample_rate, duration, and output path.
    Raises ValueError if audio is too short (< 5s after trimming).
    """
    working_path = input_path

    # Convert non-wav formats using pydub
    if not input_path.lower().endswith(".wav"):
        try:
            from pydub import AudioSegment

            audio_seg = AudioSegment.from_file(input_path)
            temp_wav = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
            temp_wav_path = temp_wav.name
            temp_wav.close()
            audio_seg.export(temp_wav_path, format="wav")
            working_path = temp_wav_path
        except Exception as exc:
            logger.error("Format conversion failed for %s: %s", input_path, exc)
            raise ValueError(f"Unsupported audio format or corrupt file: {exc}")

    try:
        # Step 1: Load audio (mono, original sample rate)
        y, sr = librosa.load(working_path, mono=True, sr=None)
        logger.info("Loaded audio: sr=%d, duration=%.2fs", sr, len(y) / sr)

        # Step 2: Noise reduction using first 0.5s as noise profile
        noise_samples = int(0.5 * sr)
        if len(y) > noise_samples:
            noise_clip = y[:noise_samples]
            y = nr.reduce_noise(
                y=y,
                sr=sr,
                y_noise=noise_clip,
                prop_decrease=0.8,
            )
        else:
            y = nr.reduce_noise(y=y, sr=sr, prop_decrease=0.8)

        # Step 3: Resample to target sample rate
        if sr != TARGET_SR:
            y = librosa.resample(y, orig_sr=sr, target_sr=TARGET_SR)
            sr = TARGET_SR

        # Step 4: Normalize
        y = librosa.util.normalize(y)

        # Step 5: Trim silence
        y_trimmed, _ = librosa.effects.trim(y, top_db=25)

        # Step 6: Duration check
        duration = len(y_trimmed) / sr
        if duration < 5.0:
            raise ValueError(
                f"Audio too short after processing: {duration:.1f}s (minimum 5.0s required)"
            )

        # Step 7: Write processed audio
        sf.write(output_path, y_trimmed, sr)
        logger.info("Processed audio saved: %s (%.2fs)", output_path, duration)

        return {
            "sample_rate": sr,
            "duration": round(duration, 2),
            "path": output_path,
        }

    finally:
        # Clean up temp wav if we created one
        if working_path != input_path and os.path.exists(working_path):
            os.remove(working_path)
