"""Transcript schemas."""
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class TranscriptBase(BaseModel):
    """Base transcript schema."""
    text: str = Field(..., min_length=1)


class TranscriptCreate(TranscriptBase):
    """Schema for creating a transcript."""
    empathy: float = 0.0
    compliance: float = 0.0
    resolution: float = 0.0
    overall: float = 0.0


class Transcript(TranscriptBase):
    """Schema for transcript response."""
    id: int
    empathy: float
    compliance: float
    resolution: float
    overall: float
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
