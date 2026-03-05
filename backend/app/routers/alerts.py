"""Alert routes for monitoring quality scores."""
import logging
from enum import Enum

from fastapi import APIRouter, Query, HTTPException, status
from pydantic import BaseModel

logger = logging.getLogger(__name__)
router = APIRouter()


class AlertLevel(str, Enum):
    CRITICAL = "critical"
    WARNING = "warning"
    INFO = "info"
    GOOD = "good"


class AlertResponse(BaseModel):
    score: float
    level: str
    message: str


@router.get("/critical", response_model=AlertResponse)
def check_critical_alert(score: float = Query(..., description="Quality score to check")):
    """Check if score triggers a critical alert."""
    return _determine_alert(score)


@router.post("/check", response_model=AlertResponse)
def check_alert(score: float):
    """Check alert level based on quality score."""
    return _determine_alert(score)


def _determine_alert(score: float) -> AlertResponse:
    """Determine alert level based on score."""
    if score < 0 or score > 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Score must be between 0 and 10"
        )
    
    if score < 5:
        level = AlertLevel.CRITICAL
        message = "Critical violation detected! Immediate attention required."
    elif score < 7:
        level = AlertLevel.WARNING
        message = "Quality below expected threshold. Review recommended."
    elif score < 8.5:
        level = AlertLevel.INFO
        message = "Quality acceptable but room for improvement."
    else:
        level = AlertLevel.GOOD
        message = "Quality meets standards. Great job!"
    
    logger.info(f"Alert checked: score={score}, level={level.value}")
    
    return AlertResponse(
        score=score,
        level=level.value,
        message=message
    )
