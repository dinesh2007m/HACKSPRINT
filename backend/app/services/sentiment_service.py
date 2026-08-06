import logging
from typing import Dict, Any
from app.ai.provider_service import ai_provider
from app.database.ai_repository import AIRepository
from app.database.survey_repository import SurveyRepository
from app.database.response_repository import ResponseRepository

logger = logging.getLogger("smart_survey.sentiment_service")


class SentimentService:
    """Service layer for AI sentiment analysis and classification"""

    @staticmethod
    def analyze_text_sentiment(text: str) -> Dict[str, Any]:
        """Classify sentiment label and score for text string"""
        result = ai_provider.classify_sentiment(text)
        AIRepository.save_sentiment_result(result)
        return result

    @staticmethod
    def analyze_survey_sentiment(survey_id: str) -> Dict[str, Any]:
        """Aggregate sentiment scores for all responses of a survey"""
        survey = SurveyRepository.get_by_id(survey_id)
        responses = ResponseRepository.get_responses(survey_id=survey_id)

        feedback_texts = []
        for r in responses:
            for ans in r.get("answers", []):
                if ans.get("answer_text"):
                    feedback_texts.append(ans.get("answer_text"))

        positive_count = 0
        neutral_count = 0
        negative_count = 0

        for txt in feedback_texts:
            res = ai_provider.classify_sentiment(txt)
            label = res.get("sentiment", "neutral")
            if label == "positive":
                positive_count += 1
            elif label == "negative":
                negative_count += 1
            else:
                neutral_count += 1

        total = len(feedback_texts) or 1
        return {
            "survey_id": survey_id,
            "survey_title": survey.get("title") if survey else "Survey Sentiment",
            "total_responses_analyzed": len(responses),
            "positive": positive_count,
            "neutral": neutral_count,
            "negative": negative_count,
            "positive_percentage": f"{(positive_count / total) * 100:.1f}%",
            "negative_percentage": f"{(negative_count / total) * 100:.1f}%",
            "overall_sentiment": "Positive" if positive_count >= negative_count else "Negative",
        }
