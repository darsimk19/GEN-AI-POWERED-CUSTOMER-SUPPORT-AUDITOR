"""Dashboard routes for statistics and analytics."""
import logging
from typing import List, Dict, Any

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db
from app.db.models import Transcript

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    """Get overall statistics from all transcripts."""
    try:
        # Get count and averages in a single query
        result = db.query(
            func.count(Transcript.id).label('total'),
            func.avg(Transcript.empathy).label('avg_empathy'),
            func.avg(Transcript.compliance).label('avg_compliance'),
            func.avg(Transcript.resolution).label('avg_resolution'),
            func.avg(Transcript.overall).label('avg_overall')
        ).first()
        
        total = result.total or 0
        avg_empathy = float(result.avg_empathy or 0.0)
        avg_compliance = float(result.avg_compliance or 0.0)
        avg_resolution = float(result.avg_resolution or 0.0)
        avg_overall = float(result.avg_overall or 0.0)
        
        logger.info(f"Stats retrieved: total={total}")
        
        return {
            "total_interactions": total,
            "avg_empathy": round(avg_empathy, 2),
            "avg_compliance": round(avg_compliance, 2),
            "avg_resolution": round(avg_resolution, 2),
            "avg_overall": round(avg_overall, 2)
        }
    except Exception as e:
        logger.error(f"Error getting stats: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving statistics: {str(e)}"
        )


@router.get("/trends")
def get_trends(days: int = 7, db: Session = Depends(get_db)):
    """Get trend data for the specified number of days."""
    try:
        # Get all transcripts ordered by date
        transcripts = db.query(Transcript).order_by(Transcript.created_at).all()
        
        if not transcripts:
            return {"trends": [], "period_days": days}
        
        # Group by day and calculate averages
        trends_dict: Dict[str, Dict[str, List[float]]] = {}
        
        for t in transcripts:
            date_key = t.created_at.strftime("%Y-%m-%d") if t.created_at else "unknown"
            
            if date_key not in trends_dict:
                trends_dict[date_key] = {"empathy": [], "compliance": [], "resolution": [], "overall": []}
            
            trends_dict[date_key]["empathy"].append(t.empathy or 0)
            trends_dict[date_key]["compliance"].append(t.compliance or 0)
            trends_dict[date_key]["resolution"].append(t.resolution or 0)
            trends_dict[date_key]["overall"].append(t.overall or 0)
        
        # Calculate averages for each day
        trends = []
        for date_key in sorted(trends_dict.keys()):
            data = trends_dict[date_key]
            trends.append({
                "date": date_key,
                "empathy": round(sum(data["empathy"]) / len(data["empathy"]), 2),
                "compliance": round(sum(data["compliance"]) / len(data["compliance"]), 2),
                "resolution": round(sum(data["resolution"]) / len(data["resolution"]), 2),
                "overall": round(sum(data["overall"]) / len(data["overall"]), 2)
            })
        
        logger.info(f"Trends retrieved: {len(trends)} days")
        
        return {"trends": trends, "period_days": days}
    except Exception as e:
        logger.error(f"Error getting trends: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving trends: {str(e)}"
        )
