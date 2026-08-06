import os
from typing import Optional

try:
    from pydantic_settings import BaseSettings

    class Settings(BaseSettings):
        API_PORT: int = 8000
        API_HOST: str = "0.0.0.0"
        ENVIRONMENT: str = "development"
        LOG_LEVEL: str = "INFO"

        SUPABASE_URL: str = "https://your-supabase-project-id.supabase.co"
        SUPABASE_SERVICE_ROLE_KEY: str = "service_role_key_placeholder"
        SUPABASE_ANON_KEY: str = "anon_key_placeholder"
        DATABASE_URL: Optional[str] = "postgresql://postgres:postgres@localhost:5432/smart_survey_db"

        JWT_SECRET_KEY: str = "e83a9f71c42b89d0123456789abcdef0123456789abcdef0123456789abcdef"
        JWT_ALGORITHM: str = "HS256"
        ACCESS_TOKEN_EXPIRE_MINUTES: int = 4320

        class Config:
            env_file = ".env"
            extra = "ignore"

    settings = Settings()

except ImportError:
    # Fallback to standard os.environ if pydantic_settings module not loaded
    class FallbackSettings:
        API_PORT: int = int(os.getenv("API_PORT", "8000"))
        API_HOST: str = os.getenv("API_HOST", "0.0.0.0")
        ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
        LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")

        SUPABASE_URL: str = os.getenv("SUPABASE_URL", "https://your-supabase-project-id.supabase.co")
        SUPABASE_SERVICE_ROLE_KEY: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "service_role_key_placeholder")
        SUPABASE_ANON_KEY: str = os.getenv("SUPABASE_ANON_KEY", "anon_key_placeholder")
        DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/smart_survey_db")

        JWT_SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "e83a9f71c42b89d0123456789abcdef0123456789abcdef0123456789abcdef")
        JWT_ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
        ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "4320"))

    settings = FallbackSettings()
