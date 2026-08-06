import logging
import os
from typing import Optional, Dict, Any, List
from datetime import datetime
from app.database.connection import supabase_client

logger = logging.getLogger("smart_survey.report_repository")

# ── Verified Supabase `report_history` columns (2026-08-06) ──────────────────
# id, survey_id, title, format, file_url, size, status, generated_by,
# generated_at
#
# Columns that DO NOT EXIST: surveyId, generatedAt, downloadUrl
# ─────────────────────────────────────────────────────────────────────────────


class ReportRepository:
    """Repository for managing report generation history in `report_history` table."""

    @staticmethod
    def save_report_log(report_data: dict) -> Dict[str, Any]:
        """Record a generated report in Supabase report_history.

        Uses real DB column names — not camelCase aliases.
        """
        rpt_id = report_data.get("id") or f"RPT-{os.urandom(2).hex().upper()}"

        record = {
            "id": rpt_id,
            "survey_id": (
                report_data.get("survey_id")
                or report_data.get("surveyId")
                or "SRV-GENERIC"
            ),
            "title": report_data.get("title", "Executive Survey Report"),
            "format": report_data.get("format", "PDF").upper(),
            "size": report_data.get("size", "1.2 MB"),
            "status": "Completed",
            "generated_by": report_data.get("generated_by", "System Admin"),
            "file_url": f"/reports/{rpt_id}/download",
            "generated_at": datetime.utcnow().isoformat(),
        }

        if supabase_client:
            try:
                res = supabase_client.table("report_history").insert(record).execute()
                if res.data and len(res.data) > 0:
                    logger.info(f"Report '{rpt_id}' saved to report_history.")
                    return _normalize_report(res.data[0])
            except Exception as e:
                logger.error(f"Supabase report_history insert failed ({rpt_id}): {e}")

        # Non-fatal: report generation itself succeeded; log failure is acceptable
        return _normalize_report(record)

    @staticmethod
    def get_history() -> List[Dict[str, Any]]:
        """Fetch all report history records from Supabase."""
        if not supabase_client:
            return []
        try:
            res = (
                supabase_client.table("report_history")
                .select("*")
                .order("generated_at", desc=True)
                .execute()
            )
            return [_normalize_report(r) for r in (res.data or [])]
        except Exception as e:
            logger.error(f"Supabase get_report_history error: {e}")
            return []

    @staticmethod
    def get_by_id(report_id: str) -> Optional[Dict[str, Any]]:
        """Fetch report metadata by ID from Supabase."""
        if not supabase_client or not report_id:
            return None
        try:
            res = (
                supabase_client.table("report_history")
                .select("*")
                .eq("id", report_id)
                .execute()
            )
            if res.data:
                return _normalize_report(res.data[0])
        except Exception as e:
            logger.error(f"Supabase get_report_by_id error ({report_id}): {e}")
        return None


def _normalize_report(row: dict) -> dict:
    """Expose camelCase aliases expected by frontend/schemas alongside real columns."""
    if not row:
        return row
    result = dict(row)
    result["surveyId"] = row.get("survey_id") or ""
    result["generatedAt"] = row.get("generated_at") or ""
    result["downloadUrl"] = row.get("file_url") or f"/reports/{row.get('id', '')}/download"
    result["generatedBy"] = row.get("generated_by") or ""
    return result
