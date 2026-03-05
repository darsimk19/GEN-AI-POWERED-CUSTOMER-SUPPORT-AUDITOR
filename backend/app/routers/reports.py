"""Reports routes for viewing historical transcripts and scores."""
import logging
from typing import List, Optional
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.db.database import get_db
from app.db.models import Transcript

logger = logging.getLogger(__name__)
router = APIRouter()


class TranscriptResponse(BaseModel):
    id: int
    text: str
    empathy: float
    compliance: float
    resolution: float
    overall: float
    created_at: Optional[datetime]
    filename: Optional[str]


class ReportResponse(BaseModel):
    id: int
    overall_score: float
    empathy_score: float
    compliance_score: float
    resolution_score: float
    date: str
    feedback: Optional[str]
    violations: List[str]
    suggestions: List[str]
    transcript_preview: str


def _transcript_to_report(transcript: Transcript) -> ReportResponse:
    """Convert a Transcript model to a ReportResponse."""
    date_str = transcript.created_at.strftime("%Y-%m-%d %H:%M") if transcript.created_at else "Unknown"
    preview = transcript.text[:200] + "..." if len(transcript.text) > 200 else transcript.text
    overall_100 = transcript.overall * 10 if transcript.overall else 0
    
    return ReportResponse(
        id=transcript.id,
        overall_score=round(overall_100, 1),
        empathy_score=round(transcript.empathy or 0, 1),
        compliance_score=round(transcript.compliance or 0, 1),
        resolution_score=round(transcript.resolution or 0, 1),
        date=date_str,
        feedback=None,
        violations=[],
        suggestions=[],
        transcript_preview=preview
    )


@router.get("/", response_model=List[ReportResponse])
def get_reports(
    filter: str = Query("all", description="Filter: all, critical, excellent, this-week, this-month"),
    db: Session = Depends(get_db)
):
    """Get all reports with optional filtering."""
    query = db.query(Transcript).order_by(Transcript.created_at.desc())
    
    if filter == "critical":
        query = query.filter(Transcript.overall < 0.5)
    elif filter == "excellent":
        query = query.filter(Transcript.overall >= 0.8)
    elif filter == "this-week":
        week_ago = datetime.utcnow() - timedelta(days=7)
        query = query.filter(Transcript.created_at >= week_ago)
    elif filter == "this-month":
        month_ago = datetime.utcnow() - timedelta(days=30)
        query = query.filter(Transcript.created_at >= month_ago)
    
    transcripts = query.all()
    logger.info(f"Reports retrieved: filter={filter}, count={len(transcripts)}")
    
    return [_transcript_to_report(t) for t in transcripts]


@router.get("/{transcript_id}", response_model=ReportResponse)
def get_report(transcript_id: int, db: Session = Depends(get_db)):
    """Get a specific report by ID."""
    transcript = db.query(Transcript).filter(Transcript.id == transcript_id).first()
    
    if not transcript:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transcript not found"
        )
    
    return _transcript_to_report(transcript)
