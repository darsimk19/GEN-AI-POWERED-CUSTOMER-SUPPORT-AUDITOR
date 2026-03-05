"""Pydantic schemas for RAG endpoints."""
from typing import List
from pydantic import BaseModel


class RAGQuery(BaseModel):
    query: str
    k: int = 3


class RAGResponse(BaseModel):
    query: str
    matches: List[str]
    count: int
