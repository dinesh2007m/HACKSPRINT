import logging
from typing import Dict, Any, List
from app.ai.provider_service import ai_provider
from app.database.response_repository import ResponseRepository

logger = logging.getLogger("smart_survey.topic_service")


class TopicService:
    """Service layer for AI topic extraction, keyword identification, and issue detection"""

    @staticmethod
    def extract_topics(survey_id: str = None, text_list: List[str] = None) -> Dict[str, Any]:
        """Extract top themes and keyword frequencies"""
        feedback_texts = text_list or []
        
        if survey_id and not feedback_texts:
            responses = ResponseRepository.get_responses(survey_id=survey_id)
            for r in responses:
                for ans in r.get("answers", []):
                    if ans.get("answer_text"):
                        feedback_texts.append(ans.get("answer_text"))

        res = ai_provider.extract_topics(feedback_texts)
        res["survey_id"] = survey_id
        return res
