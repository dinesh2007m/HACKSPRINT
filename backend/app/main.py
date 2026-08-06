import os
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config.config import settings
from app.core.logging import setup_logging
from app.database.connection import get_db_status
from app.middleware.middleware import RequestTimingAndSecurityMiddleware
from app.middleware.exceptions import setup_exception_handlers

# Initialize Structured Logging
logger = setup_logging()

# Initialize FastAPI Application
app = FastAPI(
    title="Smart Survey Platform API",
    description="Multilingual Public Survey & Analytics REST Service Backend Foundation",
    version="1.0.0",
    openapi_tags=[
        {"name": "Health", "description": "System health and database diagnostic endpoints"},
        {"name": "Auth", "description": "Authentication and user identity endpoints"},
        {"name": "Surveys", "description": "Public and administrative survey management endpoints"},
        {"name": "Analytics", "description": "Executive KPI aggregation and chart data endpoints"},
        {"name": "Reports", "description": "Executive report generation and streaming downloads"},
        {"name": "AI & Translation", "description": "Sentiment analysis and multilingual translation services"},
    ]
)

# Configure CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom Middleware for timing and security headers
app.add_middleware(RequestTimingAndSecurityMiddleware)

# Setup Global Exception Handlers (400, 401, 403, 404, 422, 500)
setup_exception_handlers(app)

logger.info("FastAPI backend application foundation initialized.")

# --- Foundation Health Endpoint ---
@app.get("/health", tags=["Health"])
def health_check():
    """
    Health check endpoint returning system operational status and database connection health.
    """
    db_status, _ = get_db_status()
    return {
        "status": "healthy",
        "database": db_status,
        "version": "1.0.0"
    }

from app.auth.routes import router as auth_router
from app.routers.user_routes import router as user_router
from app.surveys.routes import router as survey_router
from app.routers.question_routes import router as question_router
from app.responses.routes import router as response_router
from app.routers.draft_routes import router as draft_router
from app.ai.routes import router as ai_router
from app.routers.dashboard_routes import router as dashboard_router
from app.routers.analytics_routes import router as analytics_router
from app.routers.report_routes import router as report_router

# Include Production Microservice Routers
app.include_router(auth_router)
app.include_router(user_router)
app.include_router(survey_router)
app.include_router(question_router)
app.include_router(response_router)
app.include_router(draft_router)
app.include_router(ai_router)
app.include_router(dashboard_router)
app.include_router(analytics_router)
app.include_router(report_router)


