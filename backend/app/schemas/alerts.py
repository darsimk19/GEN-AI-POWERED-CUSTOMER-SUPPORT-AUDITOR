"""Pydantic schemas for alert endpoints."""
from pydantic import BaseModel


class AlertResponse(BaseModel):
    score: float
    level: str
    message: str
