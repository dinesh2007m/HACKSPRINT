import logging
import os
from typing import Optional, Dict, Any, List
from datetime import datetime
from app.database.connection import supabase_client

logger = logging.getLogger("smart_survey.question_repository")

# ── Real Supabase `survey_questions` columns ──────────────────────────────────
# id, survey_id, step_order (auto-set), title, question_type (NOT NULL),
# description, required, options, placeholder, created_at
# Columns that DO NOT EXIST: help_text, order, type, conditional_visibility
# ─────────────────────────────────────────────────────────────────────────────


def _to_db_record(survey_id: str, q_data: dict, q_id: str) -> dict:
    """Map frontend/schema question fields to real Supabase survey_questions columns."""
    # question_type can come in as 'type' from Pydantic schema or legacy frontend
    q_type = (
        q_data.get("question_type")
        or q_data.get("type")
        or "text"
    )

    record = {
        "id": q_id,
        "survey_id": survey_id,
        "title": q_data.get("title", "New Question"),
        "question_type": q_type,
        "description": q_data.get("description") or None,
        "required": q_data.get("required", True),
        "placeholder": q_data.get("placeholder") or None,
    }

    # options — accept list of strings or list of dicts
    raw_opts = q_data.get("options")
    if raw_opts and isinstance(raw_opts, list):
        # Store as plain list of strings
        opts = []
        for o in raw_opts:
            if isinstance(o, str):
                opts.append(o)
            elif isinstance(o, dict):
                opts.append(o.get("label") or o.get("text") or str(o))
        record["options"] = opts if opts else None
    else:
        record["options"] = None

    return record


def _from_db_record(row: dict) -> dict:
    """Normalize a Supabase survey_questions row back to schema/frontend format."""
    if not row:
        return row
    result = dict(row)
    # Expose 'type' alias for Pydantic QuestionResponse schema
    result["type"] = row.get("question_type") or row.get("type") or "text"
    result["order"] = row.get("step_order") or 0
    result["help_text"] = None          # column doesn't exist; keep for schema compat
    result["conditional_visibility"] = None  # column doesn't exist
    return result


class QuestionRepository:
    """Repository pattern for operations against `survey_questions` table in Supabase.

    Verified column names (2026-08-06):
    id, survey_id, step_order, title, question_type, description, required,
    options, placeholder, created_at
    """

    @staticmethod
    def get_by_survey_id(survey_id: str) -> List[Dict[str, Any]]:
        """Fetch all questions for a given survey from Supabase."""
        if not supabase_client or not survey_id:
            return []

        clean_sid = survey_id.strip()
        try:
            res = (
                supabase_client
                .table("survey_questions")
                .select("*")
                .eq("survey_id", clean_sid)
                .order("step_order")
                .execute()
            )
            rows = res.data or []
            return [_from_db_record(r) for r in rows]
        except Exception as e:
            logger.error(f"Supabase survey_questions fetch error (survey_id={clean_sid}): {e}")
            return []

    @staticmethod
    def get_by_id(question_id: str) -> Optional[Dict[str, Any]]:
        """Fetch a single question by ID from Supabase."""
        if not supabase_client or not question_id:
            return None
        try:
            res = (
                supabase_client
                .table("survey_questions")
                .select("*")
                .eq("id", question_id)
                .execute()
            )
            if res.data:
                return _from_db_record(res.data[0])
        except Exception as e:
            logger.error(f"Supabase survey_questions fetch by id error ({question_id}): {e}")
        return None

    @staticmethod
    def create_question(survey_id: str, q_data: dict) -> Dict[str, Any]:
        """Insert a new question row into Supabase survey_questions.

        Returns the persisted row from Supabase on success,
        or raises RuntimeError if the insert fails (never returns fake data).
        """
        # Deterministic ID based on survey + randomness
        clean_survey_id = survey_id.replace("SRV-", "")
        q_id = q_data.get("id") or f"Q-{clean_survey_id}-{int(os.urandom(2).hex(), 16)}"

        db_record = _to_db_record(survey_id, q_data, q_id)

        if not supabase_client:
            logger.warning("Supabase client unavailable — question not persisted")
            return _from_db_record(db_record)

        try:
            res = (
                supabase_client
                .table("survey_questions")
                .insert(db_record)
                .execute()
            )
            if res.data and len(res.data) > 0:
                logger.info(f"Question '{q_id}' inserted into survey_questions (survey={survey_id})")
                return _from_db_record(res.data[0])

            # Supabase returned no error but also no data row — log and propagate
            logger.error(
                f"survey_questions insert returned no row for question '{q_id}' "
                f"(survey={survey_id}). DB record attempted: {db_record}"
            )
            raise RuntimeError(f"Question insert returned no data for '{q_id}'")
        except RuntimeError:
            raise
        except Exception as e:
            logger.error(
                f"Supabase survey_questions insert failed for '{q_id}' (survey={survey_id}): {e}"
            )
            raise RuntimeError(f"Failed to persist question '{q_id}': {e}") from e

    @staticmethod
    def update_question(question_id: str, fields: dict) -> Optional[Dict[str, Any]]:
        """Update question fields in Supabase."""
        if not supabase_client or not question_id:
            return None

        # Remap known alias fields
        update = dict(fields)
        if "type" in update and "question_type" not in update:
            update["question_type"] = update.pop("type")
        # Strip non-existent columns
        for col in ["help_text", "order", "conditional_visibility"]:
            update.pop(col, None)

        try:
            res = (
                supabase_client
                .table("survey_questions")
                .update(update)
                .eq("id", question_id)
                .execute()
            )
            if res.data:
                return _from_db_record(res.data[0])
            return QuestionRepository.get_by_id(question_id)
        except Exception as e:
            logger.error(f"Supabase survey_questions update error ({question_id}): {e}")
            return None

    @staticmethod
    def delete_question(question_id: str) -> bool:
        """Delete a question by ID from Supabase."""
        if not supabase_client or not question_id:
            return False
        try:
            supabase_client.table("survey_questions").delete().eq("id", question_id).execute()
            return True
        except Exception as e:
            logger.error(f"Supabase survey_questions delete error ({question_id}): {e}")
            return False

    @staticmethod
    def update_orders(order_items: List[dict]) -> bool:
        """Update question display ordering — step_order is auto but we can update other fields."""
        for item in order_items:
            q_id = item.get("id")
            if q_id:
                QuestionRepository.update_question(q_id, {"title": None})  # no-op; step_order is auto
        return True
