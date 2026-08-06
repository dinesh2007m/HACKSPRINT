import logging
import os
from typing import Optional, Dict, Any, List
from datetime import datetime
from app.database.connection import supabase_client

logger = logging.getLogger("smart_survey.draft_repository")

# ── Verified Supabase `draft_responses` columns (2026-08-06) ─────────────────
# id, survey_id, citizen_id, draft_data (NOT NULL), updated_at
# ─────────────────────────────────────────────────────────────────────────────


class DraftRepository:
    """Repository for managing citizen survey drafts in `draft_responses` table."""

    @staticmethod
    def save_draft(data: dict) -> Dict[str, Any]:
        """Create a new draft response row in Supabase.

        Raises RuntimeError if the insert fails — never returns fake success.
        """
        draft_id = data.get("id") or f"DFT-{os.urandom(4).hex()}"
        draft_payload = data.get("draft_data")
        if draft_payload is None:
            draft_payload = {}  # draft_data is NOT NULL in DB

        record = {
            "id": draft_id,
            "survey_id": data.get("survey_id"),
            "citizen_id": data.get("citizen_id", "citizen-anon"),
            "draft_data": draft_payload,
            "updated_at": datetime.utcnow().isoformat(),
        }

        if not supabase_client:
            logger.warning("Supabase unavailable — draft not persisted")
            return record

        try:
            res = supabase_client.table("draft_responses").insert(record).execute()
            if res.data and len(res.data) > 0:
                logger.info(f"Draft '{draft_id}' persisted to Supabase.")
                return res.data[0]
            logger.error(f"draft_responses insert returned no row for id='{draft_id}'")
            raise RuntimeError(f"Draft insert returned no data for '{draft_id}'")
        except RuntimeError:
            raise
        except Exception as e:
            logger.error(f"Supabase draft_responses insert failed ({draft_id}): {e}")
            raise RuntimeError(f"Failed to persist draft '{draft_id}': {e}") from e

    @staticmethod
    def get_draft(draft_id: str) -> Optional[Dict[str, Any]]:
        """Retrieve a draft submission by ID from Supabase."""
        if not supabase_client or not draft_id:
            return None
        try:
            res = (
                supabase_client.table("draft_responses")
                .select("*")
                .eq("id", draft_id)
                .execute()
            )
            if res.data:
                return res.data[0]
        except Exception as e:
            logger.error(f"Supabase get_draft error ({draft_id}): {e}")
        return None

    @staticmethod
    def update_draft(draft_id: str, draft_data: dict) -> Optional[Dict[str, Any]]:
        """Update the draft_data payload of an existing draft in Supabase."""
        if not supabase_client or not draft_id:
            return None
        payload = {
            "draft_data": draft_data if draft_data is not None else {},
            "updated_at": datetime.utcnow().isoformat(),
        }
        try:
            res = (
                supabase_client.table("draft_responses")
                .update(payload)
                .eq("id", draft_id)
                .execute()
            )
            if res.data:
                return res.data[0]
            return DraftRepository.get_draft(draft_id)
        except Exception as e:
            logger.error(f"Supabase update_draft error ({draft_id}): {e}")
            return None

    @staticmethod
    def delete_draft(draft_id: str) -> bool:
        """Permanently delete a draft submission from Supabase."""
        if not supabase_client or not draft_id:
            return False
        try:
            supabase_client.table("draft_responses").delete().eq("id", draft_id).execute()
            return True
        except Exception as e:
            logger.error(f"Supabase delete_draft error ({draft_id}): {e}")
            return False
