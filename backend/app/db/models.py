"""SQLAlchemy database models."""
from datetime import datetime
from typing import Optional

from sqlalchemy import Column, Integer, String, Float, DateTime, Index
from app.db.database import Base


class Transcript(Base):
    """Transcript model for storing customer support interactions."""
    __tablename__ = "transcripts"

    id = Column(Integer, primary_key=True, index=True)
    text = Column(String, nullable=False)
    empathy = Column(Float, default=0.0, index=True)
    compliance = Column(Float, default=0.0, index=True)
    resolution = Column(Float, default=0.0, index=True)
    overall = Column(Float, default=0.0, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    filename = Column(String, nullable=True)

    # Composite index for common queries
    __table_args__ = (
        Index('idx_transcripts_created_overall', 'created_at', 'overall'),
    )

    def __repr__(self):
        return f"<Transcript(id={self.id}, empathy={self.empathy}, overall={self.overall})>"


class User(Base):
    """User model for authentication."""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, nullable=False, index=True)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Integer, default=1)

    def __repr__(self):
        return f"<User(id={self.id}, username={self.username})>"


class Epic(Base):
    """Epic model for grouping user stories."""
    __tablename__ = "epics"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    status = Column(String, default="active", index=True)  # active, completed
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f"<Epic(id={self.id}, name={self.name})>"


class Sprint(Base):
    """Sprint model for agile development."""
    __tablename__ = "sprints"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    goal = Column(String, nullable=True)
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=False)
    status = Column(String, default="planned", index=True)  # planned, active, completed
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f"<Sprint(id={self.id}, name={self.name}, status={self.status})>"


class BacklogItem(Base):
    """Backlog Item (User Story) model."""
    __tablename__ = "backlog_items"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    status = Column(String, default="backlog", index=True)  # backlog, todo, in_progress, done
    priority = Column(String, default="medium", index=True)  # low, medium, high, critical
    story_points = Column(Integer, default=0)
    sprint_id = Column(Integer, nullable=True, index=True)
    epic_id = Column(Integer, nullable=True, index=True)
    assignee = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Index for sprint backlog queries
    __table_args__ = (
        Index('idx_backlog_sprint_status', 'sprint_id', 'status'),
    )

    def __repr__(self):
        return f"<BacklogItem(id={self.id}, title={self.title}, status={self.status})>"


class Task(Base):
    """Task/Ticket model for individual work items."""
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    status = Column(String, default="todo", index=True)  # todo, in_progress, in_review, done
    priority = Column(String, default="medium", index=True)  # low, medium, high, critical
    assignee = Column(String, nullable=True)
    backlog_item_id = Column(Integer, nullable=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f"<Task(id={self.id}, title={self.title}, status={self.status})>"
