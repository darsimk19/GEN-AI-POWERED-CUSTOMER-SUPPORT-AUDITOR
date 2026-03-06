"""FastAPI application entry point."""
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db.database import Base, engine
from app.routers import auth, upload, score, rag, dashboard, alerts, reports, sprints, backlog, tickets

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting application...")
    Base.metadata.create_all(bind=engine)
    yield
    logger.info("Shutting down application...")


app = FastAPI(
    title="GenAI Customer Support Quality Auditor",
    description="AI-Powered Customer Support Quality Auditor API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(upload.router, prefix="/upload", tags=["Upload"])
app.include_router(score.router, prefix="/score", tags=["Scoring"])
app.include_router(rag.router, prefix="/rag", tags=["RAG"])
app.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
app.include_router(alerts.router, prefix="/alerts", tags=["Alerts"])
app.include_router(reports.router, prefix="/reports", tags=["Reports"])
app.include_router(sprints.router, prefix="/sprints", tags=["Sprints"])
app.include_router(backlog.router, prefix="/backlog", tags=["Backlog"])
app.include_router(tickets.router, prefix="/tickets", tags=["Tickets"])


@app.get("/")
def root():
    return {"message": "AI-Powered Customer Support Quality Auditor running!"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
