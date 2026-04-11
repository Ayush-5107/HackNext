from .depression_analyzer import DepressionAnalyzer
from .neurological_analyzer import NeurologicalAnalyzer
from .dementia_analyzer import DementiaAnalyzer
from .respiratory_analyzer import RespiratoryAnalyzer
from .parkinsons_analyzer import ParkinsonsAnalyzer

ALL_ANALYZERS = [
    DepressionAnalyzer,
    NeurologicalAnalyzer,
    ParkinsonsAnalyzer,
    DementiaAnalyzer,
    RespiratoryAnalyzer,
]
