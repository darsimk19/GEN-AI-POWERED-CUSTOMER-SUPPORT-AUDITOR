"""API endpoints for Sprint management."""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import Sprint as SprintModel
from app.schemas.agile import SprintCreate, SprintUpdate, Sprint

router = APIRouter()


@router.get("/", response_model=List[Sprint])
def get_sprints(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all sprints."""
    sprints = db.query(SprintModel).offset(skip).limit(limit).all()
    return sprints


@router.get("/{sprint_id}", response_model=Sprint)
def get_sprint(sprint_id: int, db: Session = Depends(get_db)):
    """Get a specific sprint by ID."""
    sprint = db.query(SprintModel).filter(SprintModel.id == sprint_id).first()
    if not sprint:
        raise HTTPException(status_code=404, detail="Sprint not found")
    return sprint


@router.post("/", response_model=Sprint, status_code=status.HTTP_201_CREATED)
def create_sprint(sprint: SprintCreate, db: Session = Depends(get_db)):
    """Create a new sprint."""
    db_sprint = SprintModel(**sprint.model_dump())
    db.add(db_sprint)
    db.commit()
    db.refresh(db_sprint)
    return db_sprint


@router.put("/{sprint_id}", response_model=Sprint)
def update_sprint(sprint_id: int, sprint_update: SprintUpdate, db: Session = Depends(get_db)):
    """Update a sprint."""
    sprint = db.query(SprintModel).filter(SprintModel.id == sprint_id).first()
    if not sprint:
        raise HTTPException(status_code=404, detail="Sprint not found")
    
    update_data = sprint_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(sprint, field, value)
    
    db.commit()
    db.refresh(sprint)
    return sprint


@router.delete("/{sprint_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_sprint(sprint_id: int, db: Session = Depends(get_db)):
    """Delete a sprint."""
    sprint = db.query(SprintModel).filter(SprintModel.id == sprint_id).first()
    if not sprint:
        raise HTTPException(status_code=404, detail="Sprint not found")
    
    db.delete(sprint)
    db.commit()
    return None
