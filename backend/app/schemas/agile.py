"""Pydantic schemas for Agile/Scrum management."""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


# Epic Schemas
class EpicBase(BaseModel):
    name: str
    description: Optional[str] = None
    status: str = "active"


class EpicCreate(EpicBase):
    pass


class EpicUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None


class EpicResponse(EpicBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Sprint Schemas
class SprintBase(BaseModel):
    name: str
    goal: Optional[str] = None
    start_date: datetime
    end_date: datetime
    status: str = "planned"


class SprintCreate(SprintBase):
    pass


class SprintUpdate(BaseModel):
    name: Optional[str] = None
    goal: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    status: Optional[str] = None


class SprintResponse(SprintBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Backlog Item (User Story) Schemas
class BacklogItemBase(BaseModel):
    title: str
    description: Optional[str] = None
    status: str = "backlog"
    priority: str = "medium"
    story_points: int = 0
    sprint_id: Optional[int] = None
    epic_id: Optional[int] = None
    assignee: Optional[str] = None


class BacklogItemCreate(BacklogItemBase):
    pass


class BacklogItemUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    story_points: Optional[int] = None
    sprint_id: Optional[int] = None
    epic_id: Optional[int] = None
    assignee: Optional[str] = None


class BacklogItemResponse(BacklogItemBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Task (Ticket) Schemas
class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    status: str = "todo"
    priority: str = "medium"
    assignee: Optional[str] = None
    backlog_item_id: Optional[int] = None


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    assignee: Optional[str] = None
    backlog_item_id: Optional[int] = None


class TaskResponse(TaskBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
