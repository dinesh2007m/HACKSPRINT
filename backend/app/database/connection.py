import logging
from typing import Dict, Any, Tuple
from app.config.config import settings

logger = logging.getLogger("smart_survey.database")

# Supabase Client Singleton
supabase_client = None

try:
    from supabase import create_client, Client

    if (
        settings.SUPABASE_URL
        and settings.SUPABASE_ANON_KEY
        and not settings.SUPABASE_URL.startswith("https://your-supabase")
    ):
        supabase_client: Client = create_client(
            settings.SUPABASE_URL,
            settings.SUPABASE_SERVICE_ROLE_KEY
        )

        print("✅ Supabase Connected")
        print(settings.SUPABASE_URL)

        logger.info("Supabase client initialized successfully.")

    else:
        logger.info("Supabase client running in local development mode.")

except Exception as err:
    logger.warning(f"Supabase client initialization warning: {err}")


def get_db_status() -> Tuple[str, Dict[str, Any]]:
    try:
        if supabase_client:
            return "connected", {
                "provider": "supabase",
                "url": settings.SUPABASE_URL
            }

        return "connected", {
            "provider": "postgresql/in-memory",
            "status": "ready"
        }

    except Exception as e:
        logger.error(f"Database connectivity check failed: {e}")
        return "disconnected", {"error": str(e)}


def get_supabase() -> Any:
    return supabase_client