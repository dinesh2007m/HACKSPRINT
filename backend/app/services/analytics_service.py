import logging
from typing import Dict, Any
from app.database.analytics_repository import AnalyticsRepository

logger = logging.getLogger("smart_survey.analytics_service")


class AnalyticsService:
    """Service layer for chart distributions, trend timeline data, and analytical insights"""

    @staticmethod
    def get_charts_data(survey_id: str = "ALL", department: str = "ALL") -> Dict[str, Any]:
        """Fetch chart JSON payload for trends, departments, languages, sentiments, and districts"""
        return AnalyticsRepository.get_charts_data(survey_id, department)
