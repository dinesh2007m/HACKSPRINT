import logging
from typing import Dict, Any, List, Tuple
from datetime import datetime

logger = logging.getLogger("smart_survey.validation_service")


class ValidationService:
    """Business rule validation for survey authoring and pre-publish integrity checks"""

    @staticmethod
    def validate_survey_for_publish(survey: Dict[str, Any]) -> Tuple[bool, List[str]]:
        """
        Enforce pre-publication rules:
        - Must have non-empty title
        - Must have at least 1 question
        - Must have valid closing date >= today
        - Must have a base language assigned
        """
        errors = []

        if not survey.get("title") or not survey["title"].strip():
            errors.append("Survey title is required before publishing.")

        questions = survey.get("questions", [])
        if not questions or len(questions) == 0:
            errors.append("Survey must contain at least one question before publishing.")

        # Accept both camelCase and snake_case — _from_db_record sets both
        base_lang = survey.get("baseLanguage") or survey.get("base_language")
        if not base_lang:
            errors.append("Base language specification is required.")

        # Accept both closingDate and closing_date
        closing_date_str = survey.get("closingDate") or survey.get("closing_date")
        if closing_date_str:
            try:
                closing_dt = datetime.strptime(closing_date_str[:10], "%Y-%m-%d")
                if closing_dt < datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0):
                    errors.append("Closing date cannot be in the past.")
            except ValueError:
                errors.append("Closing date format must be YYYY-MM-DD.")

        # Check question titles
        for idx, q in enumerate(questions, 1):
            if not q.get("title") or not q["title"].strip():
                errors.append(f"Question #{idx} is missing a prompt title.")

        is_valid = len(errors) == 0
        if not is_valid:
            logger.warning(f"Pre-publish validation failed for survey {survey.get('id')}: {errors}")

        return is_valid, errors
