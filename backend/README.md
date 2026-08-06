# Smart Survey Platform - FastAPI Microservice Backend

Foundation backend service for the **AI-Powered Multilingual Smart Survey Platform**.

## Project Architecture

```text
backend/
├── app/
│   ├── auth/           # Authentication module (Phase 2 endpoints)
│   ├── config/         # Centralized environment configuration (Pydantic Settings)
│   ├── core/           # Security, password hashing, JWT, logging
│   ├── database/       # Database connection pool & Supabase client integration
│   ├── dependencies/   # FastAPI Dependency Injection functions
│   ├── middleware/     # CORS, timing, security headers, exception handlers
│   ├── models/         # Database models (PostgreSQL / Supabase)
│   ├── reports/        # Executive report export engines
│   ├── routers/        # API Routers registry
│   ├── schemas/        # Pydantic data validation schemas
│   ├── services/       # Core business logic services
│   ├── surveys/        # Survey management logic
│   ├── utils/          # Date & response formatting helper utilities
│   └── main.py         # FastAPI main application entry point
├── tests/              # Automated test suites
├── .env                # Local environment variables
├── .env.example        # Template environment settings
└── requirements.txt    # Python dependencies
```

## Running the Application Locally

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Run dev server with live reload
uvicorn app.main:app --reload --port 8000
```

## Health Endpoint

```http
GET http://localhost:8000/health
```

Returns:
```json
{
  "status": "healthy",
  "database": "connected",
  "version": "1.0.0"
}
```

## API Documentation

- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)
