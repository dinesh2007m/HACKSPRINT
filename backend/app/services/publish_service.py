import logging
from typing import Dict, Any, Tuple, Optional
from app.database.survey_repository import SurveyRepository
from app.services.validation_service import ValidationService

logger = logging.getLogger("smart_survey.publish_service")


class PublishService:
    """Manages survey lifecycle state transitions: Draft -> Published -> Closed -> Archived"""

    @staticmethod
    def publish_survey(survey_id: str, user_id: str = "system") -> Tuple[Optional[Dict[str, Any]], str]:
        """Validate and transition survey status to Published"""
        survey = SurveyRepository.get_by_id(survey_id)
        if not survey:
            return None, "Survey not found."

        is_valid, errors = ValidationService.validate_survey_for_publish(survey)
        if not is_valid:
            return None, f"Publish validation failed: {'; '.join(errors)}"

        updated = SurveyRepository.update_survey(survey_id, {"status": "Published"})
        SurveyRepository.log_audit_event("PUBLISH", survey_id, user_id, "Survey published successfully.")
        logger.info(f"Survey {survey_id} published by user {user_id}")
        return updated, "Survey published successfully."

    @staticmethod
    def close_survey(survey_id: str, user_id: str = "system") -> Tuple[Optional[Dict[str, Any]], str]:
        """Transition survey status to Closed"""
        survey = SurveyRepository.get_by_id(survey_id)
        if not survey:
            return None, "Survey not found."

        updated = SurveyRepository.update_survey(survey_id, {"status": "Closed"})
        SurveyRepository.log_audit_event("CLOSE", survey_id, user_id, "Survey closed to public responses.")
        return updated, "Survey closed successfully."

    @staticmethod
    def archive_survey(survey_id: str, user_id: str = "system") -> Tuple[Optional[Dict[str, Any]], str]:
        """Soft delete survey (status -> Archived)"""
        survey = SurveyRepository.get_by_id(survey_id)
        if not survey:
            return None, "Survey not found."

        updated = SurveyRepository.update_survey(survey_id, {"status": "Archived"})
        SurveyRepository.log_audit_event("ARCHIVE", survey_id, user_id, "Survey soft-deleted/archived.")
        return updated, "Survey archived successfully."
