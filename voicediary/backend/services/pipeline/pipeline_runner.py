"""
Pipeline Runner — Orchestrator

Wires stages 1 → 7 together in a single `run()` call.
This is the main entry point that the FastAPI routes call.
"""

from __future__ import annotations
from typing import Dict, List, Optional, Type

from .audio_ingestion import AudioIngestion
from .preprocessor import AudioPreprocessor
from .feature_extractor import VocalFeatureExtractor
from .scoring import RiskScorer
from .xai_engine import XAIEngine
from .data_classes import ExplainedResult, VocalFeatures

from .analyzers.base_analyzer import BaseAnalyzer
from .analyzers import ALL_ANALYZERS


class PipelineRunner:
    """
    End-to-end voice biomarker analysis pipeline.

    Usage:
        runner = PipelineRunner()
        result = runner.run("recording.wav", history=[...])
    """

    def __init__(
        self,
        analyzer_classes: Optional[List[Type[BaseAnalyzer]]] = None,
    ):
        # Stage instances
        self.ingestion = AudioIngestion()
        self.preprocessor = AudioPreprocessor()
        self.extractor = VocalFeatureExtractor()
        self.scorer = RiskScorer()
        self.xai = XAIEngine()

        # Default: run ALL disease analyzers
        if analyzer_classes is None:
            analyzer_classes = ALL_ANALYZERS

        self.analyzers: List[BaseAnalyzer] = [cls() for cls in analyzer_classes]

    def run(
        self,
        audio_file_path: str,
        history: Optional[List[Dict]] = None,
        medication_start_index: Optional[int] = None,
    ) -> ExplainedResult:
        """
        Execute the full 7-stage pipeline.

        Args:
            audio_file_path:        path to the uploaded audio file.
            history:                list of prior feature dicts (oldest first).
            medication_start_index: index in history where medication began.

        Returns:
            ExplainedResult with features, per-disease scores, XAI messages.
        """
        history = history or []

        # ── Stage 1: Ingest ──────────────────────
        sample = self.ingestion.ingest(audio_file_path)

        # ── Stage 2: Preprocess ──────────────────
        cleaned = self.preprocessor.process(sample)

        # ── Stage 3: Extract Features ────────────
        features = self.extractor.extract(cleaned)

        # ── Stage 4: Disease Analysis ────────────
        reports = [
            analyzer.analyze(features, history)
            for analyzer in self.analyzers
        ]

        # ── Stage 5: Risk Scoring ────────────────
        scored = self.scorer.score(
            reports,
            history=history,
            medication_start_index=medication_start_index,
        )

        # ── Stage 6: XAI Explanations ────────────
        explained = self.xai.explain(scored, features, history)

        # ── Stage 7 is handled by the caller (DB persist) ──
        return explained

    def run_features_only(self, audio_file_path: str) -> VocalFeatures:
        """Run stages 1-3 only — useful for debugging / testing."""
        sample = self.ingestion.ingest(audio_file_path)
        cleaned = self.preprocessor.process(sample)
        return self.extractor.extract(cleaned)
