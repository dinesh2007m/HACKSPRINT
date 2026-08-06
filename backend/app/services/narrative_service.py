import logging
from typing import Dict, Any
from app.ai.provider_service import ai_provider
from app.database.survey_repository import SurveyRepository
from app.database.response_repository import ResponseRepository

logger = logging.getLogger("smart_survey.narrative_service")


class NarrativeService:
    """Service layer for executive governance narrative report generation"""

    @staticmethod
    def generate_narrative(survey_id: str, department: str = None) -> Dict[str, Any]:
        """Generate structured executive narrative report"""
        survey = SurveyRepository.get_by_id(survey_id)
        survey_title = survey.get("title") if survey else "Public Governance Survey"
        target_dept = department or (survey.get("department") if survey else "Department of Governance")

        responses = ResponseRepository.get_responses(survey_id=survey_id)
        samples = []
        for r in responses:
            for ans in r.get("answers", []):
                if ans.get("answer_text"):
                    samples.append(ans.get("answer_text"))

        narrative = ai_provider.generate_narrative(survey_title, target_dept, samples)
        narrative["survey_id"] = survey_id
        return narrative
