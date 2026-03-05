"""Scoring routes for transcript quality evaluation."""
import json
import logging
from typing import Dict, Any

from fastapi import APIRouter, HTTPException, status, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.db.database import get_db
from app.db.models import Transcript
from app.services.llm_scoring import score_quality

logger = logging.getLogger(__name__)
router = APIRouter()


class ScoreRequest(BaseModel):
    transcript: str
    filename: str = None


class ScoreResponse(BaseModel):
    id: int
    empathy: float
    compliance: float
    resolution: float
    overall: float
    violations: list
    suggestions: list


@router.post("/", response_model=ScoreResponse)
def score(request: ScoreRequest, db: Session = Depends(get_db)):
    """
    Score transcript quality using LLM and save to database.
    
    - **transcript**: The customer support transcript text
    - **filename**: Optional filename for reference
    """
    if not request.transcript or not request.transcript.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Transcript cannot be empty"
        )
    
    try:
        # Get LLM scoring
        result = score_quality(request.transcript)
        
        # Parse the JSON response
        parsed = json.loads(result)
        
        # Calculate overall score
        empathy = parsed.get('empathy', 0.0)
        compliance = parsed.get('compliance', 0.0)
        resolution = parsed.get('resolution', 0.0)
        overall = (empathy + compliance + resolution) / 3
        
        # Save to database
        transcript = Transcript(
            text=request.transcript,
            empathy=empathy,
            compliance=compliance,
            resolution=resolution,
            overall=overall,
            filename=request.filename
        )
        db.add(transcript)
        db.commit()
        db.refresh(transcript)
        
        logger.info(f"Scoring completed: id={transcript.id}, empathy={empathy}, compliance={compliance}, resolution={resolution}")
        
        return ScoreResponse(
            id=transcript.id,
            empathy=empathy,
            compliance=compliance,
            resolution=resolution,
            overall=overall,
            violations=parsed.get('violations', []),
            suggestions=parsed.get('suggestions', [])
        )
    except json.JSONDecodeError as e:
        logger.error(f"Error parsing LLM response: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error parsing scoring results"
        )
    except Exception as e:
        logger.error(f"Error scoring transcript: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error scoring transcript: {str(e)}"
        )
