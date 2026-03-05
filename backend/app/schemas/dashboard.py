"""Pydantic schemas for dashboard endpoints."""
from typing import List
from pydantic import BaseModel


class DashboardStats(BaseModel):
    total_interactions: int = 0
    avg_empathy: float = 0.0
    avg_compliance: float = 0.0
    avg_resolution: float = 0.0
    avg_overall: float = 0.0


class TrendData(BaseModel):
    date: str
    empathy: float
    compliance: float
    resolution: float
    overall: float


class TrendsResponse(BaseModel):
    trends: List[TrendData] = []
    period_days: int
