"""RAG (Retrieval Augmented Generation) routes."""
import logging
from typing import List

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

from app.services.rag_engine import search_policies

logger = logging.getLogger(__name__)
router = APIRouter()


class RAGRequest(BaseModel):
    query: str
    k: int = 3


class RAGResponse(BaseModel):
    query: str
    matches: List[str]
    count: int


@router.get("/", response_model=RAGResponse)
def rag(query: str, k: int = 3):
    """Search policies using RAG."""
    if not query or not query.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Query cannot be empty"
        )
    
    if k < 1 or k > 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="k must be between 1 and 10"
        )
    
    try:
        matches = search_policies(query, k=k)
        
        logger.info(f"RAG search completed: query={query[:50]}..., matches={len(matches)}")
        
        return RAGResponse(
            query=query,
            matches=matches,
            count=len(matches)
        )
    except Exception as e:
        logger.error(f"Error in RAG search: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error performing search: {str(e)}"
        )
