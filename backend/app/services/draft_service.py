import logging
from typing import Dict, Any, Optional
from app.database.draft_repository import DraftRepository
from app.database.survey_repository import SurveyRepository

logger = logging.getLogger("smart_survey.draft_service")


class DraftService:
    """Service layer managing citizen draft survey submissions"""

    @staticmethod
    def save_draft(payload: dict, user_id: str = "citizen-anon") -> Dict[str, Any]:
        """Save a new survey response draft"""
        survey_id = payload.get("survey_id")
        created = DraftRepository.save_draft(payload)
        SurveyRepository.log_audit_event("SAVE_DRAFT", survey_id, user_id, f"Draft saved ({created.get('id')})")
        logger.info(f"Saved draft {created.get('id')} for survey {survey_id}")
        return created

    @staticmethod
    def get_draft(draft_id: str) -> Optional[Dict[str, Any]]:
        """Retrieve draft submission by ID"""
        return DraftRepository.get_draft(draft_id)

    @staticmethod
    def update_draft(draft_id: str, draft_data: dict, user_id: str = "citizen-anon") -> Optional[Dict[str, Any]]:
        """Update existing draft submission"""
        updated = DraftRepository.update_draft(draft_id, draft_data)
        if updated:
            SurveyRepository.log_audit_event("UPDATE_DRAFT", updated.get("survey_id", ""), user_id, f"Draft updated ({draft_id})")
        return updated

    @staticmethod
    def delete_draft(draft_id: str, user_id: str = "citizen-anon") -> bool:
        """Delete draft submission upon completion or cancellation"""
        draft = DraftRepository.get_draft(draft_id)
        if draft:
            SurveyRepository.log_audit_event("DELETE_DRAFT", draft.get("survey_id", ""), user_id, f"Draft deleted ({draft_id})")
        return DraftRepository.delete_draft(draft_id)
