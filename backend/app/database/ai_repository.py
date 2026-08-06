import logging
import hashlib
import os
from typing import Optional, Dict, Any, List
from datetime import datetime
from app.database.connection import supabase_client

logger = logging.getLogger("smart_survey.ai_repository")


class AIRepository:
    """Repository pattern for database operations against AI tables in Supabase"""

    # --- Translations ---
    @staticmethod
    def get_cached_translation(text: str, target_lang: str) -> Optional[str]:
        """Check database cache for existing translation in Supabase"""
        if not supabase_client or not text:
            return None

        key = hashlib.md5(f"{text.strip()}:{target_lang.lower()}".encode("utf-8")).hexdigest()
        try:
            res = supabase_client.table("translations").select("*").eq("hash_key", key).execute()
            if res.data and len(res.data) > 0:
                return res.data[0]["translated_text"]
        except Exception as e:
            logger.error(f"Supabase translation cache check error: {e}")

        return None

    @staticmethod
    def cache_translation(source_text: str, target_lang: str, translated_text: str, source_lang: str = "English"):
        """Save translation to database cache in Supabase"""
        if not supabase_client:
            return

        key = hashlib.md5(f"{source_text.strip()}:{target_lang.lower()}".encode("utf-8")).hexdigest()
        record = {
            "hash_key": key,
            "source_text": source_text,
            "translated_text": translated_text,
            "source_lang": source_lang,
            "target_lang": target_lang,
            "created_at": datetime.utcnow().isoformat(),
        }

        try:
            supabase_client.table("translations").insert(record).execute()
        except Exception as e:
            logger.error(f"Supabase cache translation insert error: {e}")

    # --- Sentiment ---
    @staticmethod
    def save_sentiment_result(data: dict) -> Dict[str, Any]:
        """Save sentiment classification result in Supabase"""
        record = {
            "id": f"SNT-{os.urandom(3).hex()}",
            "text": data.get("text"),
            "sentiment": data.get("sentiment", "neutral"),
            "score": data.get("score", 0.5),
            "keywords": data.get("keywords", []),
            "created_at": datetime.utcnow().isoformat(),
        }
        if supabase_client:
            try:
                res = supabase_client.table("sentiment_results").insert(record).execute()
                if res.data and len(res.data) > 0:
                    return res.data[0]
            except Exception as e:
                logger.error(f"Supabase sentiment insert error: {e}")

        return record

    # --- AI Background Jobs ---
    @staticmethod
    def create_job(task_type: str) -> Dict[str, Any]:
        """Create new background AI job record in Supabase"""
        job_id = f"JOB-{os.urandom(4).hex()}"
        job_record = {
            "job_id": job_id,
            "task_type": task_type,
            "status": "Queued",
            "result": None,
            "error": None,
            "created_at": datetime.utcnow().isoformat(),
        }
        if supabase_client:
            try:
                res = supabase_client.table("ai_jobs").insert(job_record).execute()
                if res.data and len(res.data) > 0:
                    return res.data[0]
            except Exception as e:
                logger.error(f"Supabase ai_jobs insert error: {e}")

        return job_record

    @staticmethod
    def update_job(job_id: str, status: str, result: Any = None, error: Optional[str] = None):
        """Update background AI job status and result payload in Supabase"""
        update_payload = {"status": status, "result": result, "error": error}
        if supabase_client:
            try:
                supabase_client.table("ai_jobs").update(update_payload).eq("job_id", job_id).execute()
            except Exception as e:
                logger.error(f"Supabase ai_jobs update error: {e}")

    @staticmethod
    def get_job(job_id: str) -> Optional[Dict[str, Any]]:
        """Retrieve background AI job status from Supabase"""
        if not supabase_client or not job_id:
            return None

        try:
            res = supabase_client.table("ai_jobs").select("*").eq("job_id", job_id).execute()
            if res.data and len(res.data) > 0:
                return res.data[0]
        except Exception as e:
            logger.error(f"Supabase ai_jobs fetch error: {e}")

        return None

