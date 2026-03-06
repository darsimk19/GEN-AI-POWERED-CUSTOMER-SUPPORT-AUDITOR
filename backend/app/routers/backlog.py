"""Backlog management API endpoints."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import BacklogItem, Epic
from app.schemas.agile import BacklogItemCreate, BacklogItemUpdate, BacklogItemResponse, EpicCreate, EpicUpdate, EpicResponse

router = APIRouter()


# Epic Endpoints
@router.get("/epics", response_model=List[EpicResponse])
def get_epics(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all epics."""
    epics = db.query(Epic).offset(skip).limit(limit).all()
    return epics


@router.get("/epics/{epic_id}", response_model=EpicResponse)
def get_epic(epic_id: int, db: Session = Depends(get_db)):
    """Get a specific epic by ID."""
    epic = db.query(Epic).filter(Epic.id == epic_id).first()
    if not epic:
        raise HTTPException(status_code=404, detail="Epic not found")
    return epic


@router.post("/epics", response_model=EpicResponse, status_code=status.HTTP_201_CREATED)
def create_epic(epic: EpicCreate, db: Session = Depends(get_db)):
    """Create a new epic."""
    db_epic = Epic(**epic.model_dump())
    db.add(db_epic)
    db.commit()
    db.refresh(db_epic)
    return db_epic


@router.put("/epics/{epic_id}", response_model=EpicResponse)
def update_epic(epic_id: int, epic_update: EpicUpdate, db: Session = Depends(get_db)):
    """Update an epic."""
    epic = db.query(Epic).filter(Epic.id == epic_id).first()
    if not epic:
        raise HTTPException(status_code=404, detail="Epic not found")
    
    update_data = epic_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(epic, key, value)
    
    db.commit()
    db.refresh(epic)
    return epic


@router.delete("/epics/{epic_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_epic(epic_id: int, db: Session = Depends(get_db)):
    """Delete an epic."""
    epic = db.query(Epic).filter(Epic.id == epic_id).first()
    if not epic:
        raise HTTPException(status_code=404, detail="Epic not found")
    
    db.delete(epic)
    db.commit()
    return None


# Backlog Item Endpoints
@router.get("/items", response_model=List[BacklogItemResponse])
def get_backlog_items(
    skip: int = 0, 
    limit: int = 100, 
    sprint_id: Optional[int] = None,
    epic_id: Optional[int] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get all backlog items with optional filters."""
    query = db.query(BacklogItem)
    
    if sprint_id is not None:
        query = query.filter(BacklogItem.sprint_id == sprint_id)
    if epic_id is not None:
        query = query.filter(BacklogItem.epic_id == epic_id)
    if status:
        query = query.filter(BacklogItem.status == status)
    
    items = query.offset(skip).limit(limit).all()
    return items


@router.get("/items/{item_id}", response_model=BacklogItemResponse)
def get_backlog_item(item_id: int, db: Session = Depends(get_db)):
    """Get a specific backlog item by ID."""
    item = db.query(BacklogItem).filter(BacklogItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Backlog item not found")
    return item


@router.post("/items", response_model=BacklogItemResponse, status_code=status.HTTP_201_CREATED)
def create_backlog_item(item: BacklogItemCreate, db: Session = Depends(get_db)):
    """Create a new backlog item."""
    db_item = BacklogItem(**item.model_dump())
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item


@router.put("/items/{item_id}", response_model=BacklogItemResponse)
def update_backlog_item(item_id: int, item_update: BacklogItemUpdate, db: Session = Depends(get_db)):
    """Update a backlog item."""
    item = db.query(BacklogItem).filter(BacklogItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Backlog item not found")
    
    update_data = item_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(item, key, value)
    
    db.commit()
    db.refresh(item)
    return item


@router.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_backlog_item(item_id: int, db: Session = Depends(get_db)):
    """Delete a backlog item."""
    item = db.query(BacklogItem).filter(BacklogItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Backlog item not found")
    
    db.delete(item)
    db.commit()
    return None
