"""Pydantic schemas for scoring."""
from typing import List
from pydantic import BaseModel, Field


class ScoreRequest(BaseModel):
    transcript: str


class QualityScore(BaseModel):
    empathy: float
    compliance: float
    resolution: float
    overall: float
    violations: List[str] = []
    suggestions: List[str] = []
