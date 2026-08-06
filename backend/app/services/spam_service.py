import logging
from typing import Dict, Any
from app.ai.provider_service import ai_provider

logger = logging.getLogger("smart_survey.spam_service")


class SpamService:
    """Service layer for spam, profanity, and gibberish detection"""

    @staticmethod
    def detect_spam(text: str) -> Dict[str, Any]:
        """Detect spam score and reasons"""
        return ai_provider.detect_spam(text)
