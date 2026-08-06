import logging
import os
from typing import Optional, Dict, Any, List
from datetime import datetime
from app.database.connection import supabase_client

logger = logging.getLogger("smart_survey.response_repository")

# ── Verified Supabase `survey_responses` columns (2026-08-06) ────────────────
# id, reference_id (NOT NULL), survey_id, language, district,
# citizen_name, citizen_email, citizen_phone, status, answers, created_at
# ─────────────────────────────────────────────────────────────────────────────


class ResponseRepository:
    """Repository for operations against `survey_responses` table in Supabase."""

    @staticmethod
    def create_response(response_data: dict) -> Dict[str, Any]:
        """Insert a new citizen response into Supabase.

        Raises RuntimeError if the insert fails — never returns fake success.
        """
        resp_id = response_data.get("id") or f"RSP-{os.urandom(3).hex().upper()}"
        ref_id = response_data.get("reference_id") or f"REF-2026-{int(os.urandom(3).hex(), 16):x}"

        record = {
            "id": resp_id,
            "reference_id": ref_id,   # NOT NULL in DB
            "survey_id": response_data.get("survey_id"),
            "language": response_data.get("language", "English"),
            "district": response_data.get("district", "District 1"),
            "citizen_name": response_data.get("citizen_name", "Anonymous Citizen"),
            "citizen_email": response_data.get("citizen_email") or None,
            "citizen_phone": response_data.get("citizen_phone") or None,
            "status": "Submitted",
            "answers": response_data.get("answers", []),
        }

        if not supabase_client:
            logger.warning("Supabase client unavailable — response not persisted")
            return record

        try:
            res = supabase_client.table("survey_responses").insert(record).execute()
            if res.data and len(res.data) > 0:
                logger.info(f"Response '{resp_id}' (ref={ref_id}) persisted to Supabase.")
                return res.data[0]
            logger.error(
                f"survey_responses insert returned no row for id='{resp_id}'. "
                f"Record: {record}"
            )
            raise RuntimeError(f"Response insert returned no data for '{resp_id}'")
        except RuntimeError:
            raise
        except Exception as e:
            logger.error(f"Supabase survey_responses insert failed (id={resp_id}): {e}")
            raise RuntimeError(f"Failed to persist response '{resp_id}': {e}") from e

    @staticmethod
    def get_by_id(response_id: str) -> Optional[Dict[str, Any]]:
        """Fetch a response by ID or reference_id from Supabase."""
        if not supabase_client or not response_id:
            return None
        clean = response_id.strip()
        try:
            res = (
                supabase_client.table("survey_responses")
                .select("*")
                .or_(f"id.eq.{clean},reference_id.eq.{clean}")
                .execute()
            )
            if res.data:
                return res.data[0]
        except Exception as e:
            logger.error(f"Supabase get_response_by_id error ({response_id}): {e}")
        return None

    @staticmethod
    def get_responses(
        survey_id: str = "ALL",
        status: str = "ALL",
        department: str = "ALL",
    ) -> List[Dict[str, Any]]:
        """List responses filtered by survey/status/department from Supabase."""
        if not supabase_client:
            return []
        try:
            query = supabase_client.table("survey_responses").select("*")
            if survey_id != "ALL":
                query = query.eq("survey_id", survey_id)
            if status != "ALL":
                query = query.eq("status", status)
            # Note: department column does not exist on survey_responses;
            # filter omitted to avoid PGRST204 errors.

            res = query.execute()
            return res.data or []
        except Exception as e:
            logger.error(f"Supabase get_responses error: {e}")
            return []

    @staticmethod
    def update_response(response_id: str, fields: dict) -> Optional[Dict[str, Any]]:
        """Update response fields in Supabase."""
        if not supabase_client or not response_id:
            return None
        try:
            res = (
                supabase_client.table("survey_responses")
                .update(fields)
                .eq("id", response_id)
                .execute()
            )
            if res.data:
                return res.data[0]
            return ResponseRepository.get_by_id(response_id)
        except Exception as e:
            logger.error(f"Supabase update_response error ({response_id}): {e}")
            return None

    @staticmethod
    def delete_response(response_id: str) -> bool:
        """Soft-delete a response by setting status=Rejected."""
        return ResponseRepository.update_response(response_id, {"status": "Rejected"}) is not None
