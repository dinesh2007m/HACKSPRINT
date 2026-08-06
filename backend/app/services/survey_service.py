import logging
import os
from typing import Dict, Any, List, Optional
from app.database.survey_repository import SurveyRepository
from app.database.question_repository import QuestionRepository

logger = logging.getLogger("smart_survey.survey_service")


class SurveyService:
    """Service layer orchestrating survey operations and deep duplication"""

    @staticmethod
    def get_surveys(search: str = "", status: str = "ALL", category: str = "ALL", department: str = "ALL") -> List[Dict[str, Any]]:
        """List surveys matching criteria"""
        return SurveyRepository.get_surveys(search, status, category, department)

    @staticmethod
    def get_by_id(survey_id: str) -> Optional[Dict[str, Any]]:
        """Fetch survey by ID"""
        return SurveyRepository.get_by_id(survey_id)

    @staticmethod
    def get_by_code(code: str) -> Optional[Dict[str, Any]]:
        """Fetch survey by 6-digit access code"""
        return SurveyRepository.get_by_code(code)

    @staticmethod
    def create_survey(survey_data: dict, user_id: str = "system") -> Dict[str, Any]:
        """Create new survey"""
        created = SurveyRepository.create_survey(survey_data)
        SurveyRepository.log_audit_event("CREATE", created["id"], user_id, f"Created survey '{created['title']}'")
        return created

    @staticmethod
    def update_survey(survey_id: str, fields: dict, user_id: str = "system") -> Optional[Dict[str, Any]]:
        """Update survey record"""
        updated = SurveyRepository.update_survey(survey_id, fields)
        if updated:
            SurveyRepository.log_audit_event("UPDATE", survey_id, user_id, "Updated survey details.")
        return updated

    @staticmethod
    def delete_survey(survey_id: str, user_id: str = "system") -> bool:
        """Soft delete survey"""
        success = SurveyRepository.delete_survey(survey_id)
        if success:
            SurveyRepository.log_audit_event("DELETE", survey_id, user_id, "Archived survey.")
        return success

    @staticmethod
    def duplicate_survey(survey_id: str, user_id: str = "system") -> Optional[Dict[str, Any]]:
        """
        Deep Copy Survey:
        - Copies survey metadata
        - Generates new unique 6-digit access code
        - Sets status to Draft
        - Deep copies all questions and options
        """
        original = SurveyRepository.get_by_id(survey_id)
        if not original:
            return None

        val = int(os.urandom(3).hex(), 16)
        new_code = str(100000 + (val % 900000))
        new_survey_id = f"SRV-{new_code}"

        dup_payload = {
            "id": new_survey_id,
            "code": new_code,
            "title": f"{original['title']} (Copy)",
            "description": original.get("description", ""),
            "department": original.get("department", "General Governance"),
            "category": original.get("category", "General"),
            "baseLanguage": original.get("baseLanguage", "English"),
            "supportedLanguages": list(original.get("supportedLanguages", ["English"])),
            "status": "Draft",
            "closingDate": original.get("closingDate", "2026-12-31"),
            "estimated_duration_minutes": original.get("estimated_duration_minutes", 5),
        }

        # Create base survey
        dup_survey = SurveyRepository.create_survey(dup_payload)

        # Deep copy questions
        orig_questions = QuestionRepository.get_by_survey_id(survey_id)
        dup_questions = []
        for q in orig_questions:
            q_copy = dict(q)
            q_copy.pop("id", None)
            new_q = QuestionRepository.create_question(new_survey_id, q_copy)
            dup_questions.append(new_q)

        dup_survey["questions"] = dup_questions
        SurveyRepository.log_audit_event("DUPLICATE", new_survey_id, user_id, f"Duplicated from {survey_id}")
        logger.info(f"Survey {survey_id} duplicated into {new_survey_id} (Code: {new_code})")
        return dup_survey
