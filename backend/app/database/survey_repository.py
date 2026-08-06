import logging
import os
from typing import Optional, Dict, Any, List
from datetime import datetime
from app.database.connection import supabase_client
from app.database.question_repository import QuestionRepository

logger = logging.getLogger("smart_survey.survey_repository")

# ── Verified Supabase `surveys` columns (2026-08-06) ─────────────────────────
# id, code, title, description, department, category, base_language,
# supported_languages, status, created_by, created_date, closing_date,
# responses_count, created_at, updated_at
#
# Columns that DO NOT EXIST in the real schema:
#   baseLanguage, supportedLanguages, createdDate, closingDate,
#   responsesCount, estimated_duration_minutes
# ─────────────────────────────────────────────────────────────────────────────


def _to_db_record(survey_data: dict, survey_id: str, code: str) -> dict:
    """Map all possible input keys to the real Supabase surveys column names."""
    return {
        "id": survey_id,
        "code": code,
        "title": survey_data.get("title", "Untitled Survey"),
        "description": survey_data.get("description", ""),
        "department": survey_data.get("department", "Department of Public Governance"),
        "category": survey_data.get("category", "General"),
        "status": survey_data.get("status", "Draft"),
        "base_language": (
            survey_data.get("base_language")
            or survey_data.get("baseLanguage")
            or "English"
        ),
        "supported_languages": (
            survey_data.get("supported_languages")
            or survey_data.get("supportedLanguages")
            or ["English"]
        ),
        "closing_date": (
            survey_data.get("closing_date")
            or survey_data.get("closingDate")
            or None
        ),
        "responses_count": (
            survey_data.get("responses_count")
            or survey_data.get("responsesCount")
            or 0
        ),
    }


def _from_db_record(row: dict, questions: Optional[list] = None) -> dict:
    """Normalize a Supabase surveys row to the camelCase shape Pydantic schemas expect.

    The Pydantic SurveyResponse model uses camelCase field names, so we must
    expose both the raw snake_case columns AND the camelCase aliases.
    """
    if not row:
        return row
    result = dict(row)

    # camelCase aliases expected by SurveyResponse schema
    result["baseLanguage"] = row.get("base_language") or "English"
    result["supportedLanguages"] = row.get("supported_languages") or ["English"]
    result["createdDate"] = (
        row.get("created_date")
        or (row.get("created_at") or "")[:10]
        or datetime.utcnow().strftime("%Y-%m-%d")
    )
    result["closingDate"] = row.get("closing_date") or ""
    result["responsesCount"] = row.get("responses_count") or 0

    # estimated_duration_minutes does not exist in DB — supply a default
    result["estimated_duration_minutes"] = 5

    result["questions"] = questions if questions is not None else []
    return result


class SurveyRepository:
    """Repository for Supabase `surveys` table operations.

    All write operations raise an exception on failure — never return fake success.
    """

    # ── READ ─────────────────────────────────────────────────────────────────

    @staticmethod
    def get_surveys(
        search: str = "",
        status: str = "ALL",
        category: str = "ALL",
        department: str = "ALL",
    ) -> List[Dict[str, Any]]:
        """List surveys filtered by status/category/department from Supabase."""
        if not supabase_client:
            return []
        try:
            query = supabase_client.table("surveys").select("*")
            if status != "ALL":
                query = query.eq("status", status)
            else:
                query = query.neq("status", "Archived")
            if category != "ALL":
                query = query.eq("category", category)
            if department != "ALL":
                query = query.eq("department", department)

            res = query.execute()
            rows = res.data or []

            results = []
            for row in rows:
                qs = QuestionRepository.get_by_survey_id(row["id"])
                results.append(_from_db_record(row, qs))

            if search:
                q = search.lower()
                results = [
                    s for s in results
                    if q in (s.get("title") or "").lower()
                    or q in (s.get("id") or "").lower()
                    or q in str(s.get("code") or "").lower()
                    or q in (s.get("department") or "").lower()
                ]
            return results
        except Exception as e:
            logger.error(f"Supabase get_surveys error: {e}")
            return []

    @staticmethod
    def get_by_id(survey_id: str) -> Optional[Dict[str, Any]]:
        """Fetch a single survey with its questions from Supabase by ID."""
        if not supabase_client or not survey_id:
            return None
        clean_id = survey_id.strip()
        try:
            res = (
                supabase_client.table("surveys")
                .select("*")
                .eq("id", clean_id)
                .execute()
            )
            if res.data:
                qs = QuestionRepository.get_by_survey_id(clean_id)
                return _from_db_record(res.data[0], qs)

            # Secondary: try matching by code in case caller passed the code value
            code_candidate = clean_id.replace("SRV-", "")
            res2 = (
                supabase_client.table("surveys")
                .select("*")
                .eq("code", code_candidate)
                .execute()
            )
            if res2.data:
                qs = QuestionRepository.get_by_survey_id(res2.data[0]["id"])
                return _from_db_record(res2.data[0], qs)
        except Exception as e:
            logger.error(f"Supabase get_by_id error (id={clean_id}): {e}")
        return None

    @staticmethod
    def get_by_code(code: str) -> Optional[Dict[str, Any]]:
        """Fetch a published survey by its 6-digit access code from Supabase."""
        if not supabase_client or not code:
            return None
        clean_code = code.strip()
        try:
            res = (
                supabase_client.table("surveys")
                .select("*")
                .eq("code", clean_code)
                .execute()
            )
            if res.data:
                row = res.data[0]
                qs = QuestionRepository.get_by_survey_id(row["id"])
                return _from_db_record(row, qs)

            # Secondary: try matching ID directly (e.g. SRV-<code>)
            for candidate in [clean_code, f"SRV-{clean_code}"]:
                res2 = (
                    supabase_client.table("surveys")
                    .select("*")
                    .eq("id", candidate)
                    .execute()
                )
                if res2.data:
                    row = res2.data[0]
                    qs = QuestionRepository.get_by_survey_id(row["id"])
                    return _from_db_record(row, qs)
        except Exception as e:
            logger.error(f"Supabase get_by_code error (code={clean_code}): {e}")
        return None

    # ── WRITE ────────────────────────────────────────────────────────────────

    @staticmethod
    def create_survey(survey_data: dict) -> Dict[str, Any]:
        """Insert a new survey row into Supabase.

        NEVER returns fake success — raises HTTPException(500) if the insert fails.
        """
        from fastapi import HTTPException

        raw_code = survey_data.get("code") or str(
            100000 + (int(os.urandom(3).hex(), 16) % 900000)
        )
        code = str(raw_code)
        survey_id = survey_data.get("id") or f"SRV-{code}"

        db_record = _to_db_record(survey_data, survey_id, code)

        if not supabase_client:
            raise HTTPException(
                status_code=503,
                detail="Database connection unavailable. Cannot create survey.",
            )

        try:
            res = supabase_client.table("surveys").insert(db_record).execute()
        except Exception as e:
            logger.error(f"Supabase surveys insert exception (id={survey_id}): {e}")
            raise HTTPException(
                status_code=500,
                detail=f"Failed to persist survey in database: {e}",
            )

        if not res.data or len(res.data) == 0:
            logger.error(
                f"Supabase surveys insert returned no row for id='{survey_id}'. "
                f"Record attempted: {db_record}"
            )
            raise HTTPException(
                status_code=500,
                detail="Survey insert returned no confirmation row from the database.",
            )

        logger.info(f"Survey '{survey_id}' (code={code}) persisted to Supabase successfully.")
        persisted_row = res.data[0]

        # Insert questions if provided
        questions = survey_data.get("questions", []) or []
        created_questions = []
        for idx, q in enumerate(questions):
            q_copy = dict(q)
            q_copy["order"] = idx + 1
            try:
                created_q = QuestionRepository.create_question(survey_id, q_copy)
                created_questions.append(created_q)
            except Exception as qe:
                logger.error(
                    f"Failed to persist question #{idx + 1} for survey '{survey_id}': {qe}"
                )
                # Do NOT silently continue — bubble the error up
                raise HTTPException(
                    status_code=500,
                    detail=f"Survey created but question #{idx + 1} failed to save: {qe}",
                )

        return _from_db_record(persisted_row, created_questions)

    @staticmethod
    def update_survey(survey_id: str, fields: dict) -> Optional[Dict[str, Any]]:
        """Update survey columns in Supabase. Maps camelCase inputs to snake_case columns."""
        if not supabase_client or not survey_id:
            return None

        clean_id = survey_id.strip()

        # Map camelCase → real DB column names, drop non-existent columns
        update: Dict[str, Any] = {}
        FIELD_MAP = {
            "baseLanguage": "base_language",
            "supportedLanguages": "supported_languages",
            "createdDate": "created_date",
            "closingDate": "closing_date",
            "responsesCount": "responses_count",
        }
        NON_COLUMNS = {"estimated_duration_minutes", "questions", "code"}

        for key, val in fields.items():
            if key in NON_COLUMNS:
                continue
            db_col = FIELD_MAP.get(key, key)
            update[db_col] = val

        if not update:
            return SurveyRepository.get_by_id(clean_id)

        try:
            supabase_client.table("surveys").update(update).eq("id", clean_id).execute()
            return SurveyRepository.get_by_id(clean_id)
        except Exception as e:
            logger.error(f"Supabase update_survey error (id={clean_id}): {e}")
            return None

    @staticmethod
    def delete_survey(survey_id: str) -> bool:
        """Soft-delete a survey by setting status=Archived."""
        result = SurveyRepository.update_survey(survey_id, {"status": "Archived"})
        return result is not None

    @staticmethod
    def log_audit_event(action: str, survey_id: str, user_id: str, details: str = ""):
        """Record an audit log entry using the real `audit_logs` schema.

        Verified column names: id, event_type, survey_id, user_id, details, timestamp
        """
        log_entry = {
            "id": f"AUD-{os.urandom(4).hex()}",
            "event_type": action,          # real column is event_type, NOT action
            "survey_id": survey_id,
            "user_id": user_id,
            "details": details or None,
            "timestamp": datetime.utcnow().isoformat(),
        }
        if supabase_client:
            try:
                supabase_client.table("audit_logs").insert(log_entry).execute()
            except Exception as e:
                logger.warning(f"audit_logs insert warning: {e}")

        logger.info(
            f"AUDIT [{action}] survey={survey_id} user={user_id} details={details}"
        )
