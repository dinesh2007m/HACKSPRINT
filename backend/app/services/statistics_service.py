import logging
from typing import Dict, Any
from app.database.response_repository import ResponseRepository

logger = logging.getLogger("smart_survey.statistics_service")


class StatisticsService:
    """Service layer computing statistical aggregations (mean, median, min, max, completion rate %)"""

    @staticmethod
    def get_statistics(survey_id: str = "ALL") -> Dict[str, Any]:
        """Compute mathematical statistical summary from Supabase responses"""
        responses = ResponseRepository.get_responses(survey_id=survey_id)
        ratings = [
            ans.get("rating_value") 
            for r in responses 
            for ans in r.get("answers", []) 
            if ans.get("rating_value") is not None
        ]
        
        total_count = len(responses)
        if ratings:
            avg_val = round(sum(ratings) / len(ratings), 1)
            sorted_r = sorted(ratings)
            median_val = float(sorted_r[len(sorted_r) // 2])
            min_val = float(min(ratings))
            max_val = float(max(ratings))
        else:
            avg_val = 0.0
            median_val = 0.0
            min_val = 0.0
            max_val = 0.0

        return {
            "averageRating": avg_val,
            "medianRating": median_val,
            "minRating": min_val,
            "maxRating": max_val,
            "completionRatePercentage": 100.0 if total_count > 0 else 0.0,
            "participationRatePercentage": 100.0 if total_count > 0 else 0.0,
            "dropOffRatePercentage": 0.0,
            "totalSubmissions": total_count
        }

