"""API endpoints for Backlog and Epic management."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import Epic as EpicModel, BacklogItem as BacklogItemModel
from app.schemas.agile import (
    EpicCreate, EpicUpdate, Epic,
    BacklogItemCreate, BacklogItemUpdate, BacklogItem
)

router = APIRouter()


# Epic Endpoints
@router.get("/epics", response_model=List[Epic])
def get_epics(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all epics."""
    epics = db.query(EpicModel).offset(skip).limit(limit).all()
    return epics


@router.get("/epics/{epic_id}", response_model=Epic)
def get_epic(epic_id: int, db: Session = Depends(get_db)):
    """Get a specific epic by ID."""
    epic = db.query(Epic).filter(Epic.id == epic_id).first()
    if not epic:
        raise HTTPException(status_code=404, detail="Epic not found")
    return epic


@router.post("/epics", response_model=Epic, status_code=status.HTTP_201_CREATED)
def create_epic(epic: EpicCreate, db: Session = Depends(get_db)):
    """Create a new epic."""
    db_epic = EpicModel(**epic.model_dump())
    db.add(db_epic)
    db.commit()
    db.refresh(db_epic)
    return db_epic


@router.put("/epics/{epic_id}", response_model=Epic)
def update_epic(epic_id: int, epic_update: EpicUpdate, db: Session = Depends(get_db)):
    """Update an epic."""
    epic = db.query(EpicModel).filter(EpicModel.id == epic_id).first()
    if not epic:
        raise HTTPException(status_code=404, detail="Epic not found")
    
    update_data = epic_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(epic, field, value)
    
    db.commit()
    db.refresh(epic)
    return epic


@router.delete("/epics/{epic_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_epic(epic_id: int, db: Session = Depends(get_db)):
    """Delete an epic."""
    epic = db.query(EpicModel).filter(EpicModel.id == epic_id).first()
    if not epic:
        raise HTTPException(status_code=404, detail="Epic not found")
    
    db.delete(epic)
    db.commit()
    return None


# Backlog Item Endpoints
@router.get("/items", response_model=List[BacklogItem])
def get_backlog_items(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = Query(None),
    sprint_id: Optional[int] = Query(None),
    epic_id: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    """Get all backlog items with optional filtering."""
    query = db.query(BacklogItemModel)
    
    if status:
        query = query.filter(BacklogItemModel.status == status)
    if sprint_id is not None:
        query = query.filter(BacklogItemModel.sprint_id == sprint_id)
    if epic_id is not None:
        query = query.filter(BacklogItemModel.epic_id == epic_id)
    
    items = query.offset(skip).limit(limit).all()
    return items


@router.get("/items/{item_id}", response_model=BacklogItem)
def get_backlog_item(item_id: int, db: Session = Depends(get_db)):
    """Get a specific backlog item by ID."""
    item = db.query(BacklogItem).filter(BacklogItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Backlog item not found")
    return item


@router.post("/items", response_model=BacklogItem, status_code=status.HTTP_201_CREATED)
def create_backlog_item(item: BacklogItemCreate, db: Session = Depends(get_db)):
    """Create a new backlog item."""
    db_item = BacklogItemModel(**item.model_dump())
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item


@router.put("/items/{item_id}", response_model=BacklogItem)
def update_backlog_item(item_id: int, item_update: BacklogItemUpdate, db: Session = Depends(get_db)):
    """Update a backlog item."""
    item = db.query(BacklogItemModel).filter(BacklogItemModel.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Backlog item not found")
    
    update_data = item_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)
    
    db.commit()
    db.refresh(item)
    return item


@router.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_backlog_item(item_id: int, db: Session = Depends(get_db)):
    """Delete a backlog item."""
    item = db.query(BacklogItemModel).filter(BacklogItemModel.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Backlog item not found")
    
    db.delete(item)
    db.commit()
    return None
