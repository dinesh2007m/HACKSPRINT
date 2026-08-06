import logging
from typing import Dict, Any, List, Optional
from app.database.question_repository import QuestionRepository
from app.database.survey_repository import SurveyRepository

logger = logging.getLogger("smart_survey.question_service")


class QuestionService:
    """Service layer for question creation, updates, options, and order management"""

    @staticmethod
    def add_question(survey_id: str, q_data: dict, user_id: str = "system") -> Dict[str, Any]:
        """Add a new question to an existing survey"""
        created = QuestionRepository.create_question(survey_id, q_data)
        SurveyRepository.log_audit_event("ADD_QUESTION", survey_id, user_id, f"Added question {created.get('id')}")
        return created

    @staticmethod
    def update_question(question_id: str, fields: dict, user_id: str = "system") -> Optional[Dict[str, Any]]:
        """Update question properties"""
        updated = QuestionRepository.update_question(question_id, fields)
        if updated:
            SurveyRepository.log_audit_event("UPDATE_QUESTION", updated.get("survey_id", ""), user_id, f"Updated question {question_id}")
        return updated

    @staticmethod
    def delete_question(question_id: str, user_id: str = "system") -> bool:
        """Delete question by ID"""
        res = QuestionRepository.delete_question(question_id)
        return res

    @staticmethod
    def reorder_questions(order_items: List[dict], user_id: str = "system") -> bool:
        """Update question display ordering"""
        return QuestionRepository.update_orders(order_items)
