"""Pydantic schemas for upload endpoints."""
from pydantic import BaseModel


class TranscriptResponse(BaseModel):
    transcript: str
    filename: str


class ChatUploadResponse(BaseModel):
    chat_text: str
    filename: str
