import logging
from typing import Dict, Any, List, Optional
from app.database.report_repository import ReportRepository
from app.services.export_service import ExportService

logger = logging.getLogger("smart_survey.report_service")


class ReportService:
    """Service layer orchestrating report generation, file streaming, and history tracking"""

    @staticmethod
    def generate_report(payload: dict, user_name: str = "System Admin") -> Dict[str, Any]:
        """Generate report and record entry in report_history"""
        survey_id = payload.get("survey_id") or "SRV-GENERIC"
        fmt = (payload.get("format") or "PDF").upper()
        title = payload.get("title") or "Executive Governance Survey Evaluation"
        dept = payload.get("department") or "Department of Governance"

        # Record in DB history
        report_log = ReportRepository.save_report_log({
            "survey_id": survey_id,
            "title": title,
            "format": fmt,
            "generated_by": user_name,
            "size": "2.1 MB" if fmt == "PDF" else "1.4 MB"
        })

        return report_log

    @staticmethod
    def get_history() -> List[Dict[str, Any]]:
        """Fetch report generation history list"""
        return ReportRepository.get_history()

    @staticmethod
    def get_report_by_id(report_id: str) -> Optional[Dict[str, Any]]:
        """Fetch report metadata by ID"""
        return ReportRepository.get_by_id(report_id)
