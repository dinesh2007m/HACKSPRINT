import logging
from typing import Dict, Any, Tuple
from app.ai.provider_service import ai_provider
from app.database.ai_repository import AIRepository
from app.database.survey_repository import SurveyRepository

logger = logging.getLogger("smart_survey.translation_service")


class TranslationService:
    """Service layer for regional language translation with database caching"""

    @staticmethod
    def translate_text(text: str, target_language: str, source_language: str = "English") -> Tuple[str, bool]:
        """
        Translate a text string into target regional language.
        Returns (translated_text, is_cached)
        """
        if not text or not text.strip():
            return "", False

        if target_language.lower() == source_language.lower():
            return text, False

        # 1. Check database cache
        cached = AIRepository.get_cached_translation(text, target_language)
        if cached:
            logger.info(f"Retrieved cached translation for target language '{target_language}'")
            return cached, True

        # 2. Perform AI translation
        translated = ai_provider.translate(text, target_language, source_language)

        # 3. Cache translation in database
        AIRepository.cache_translation(text, target_language, translated, source_language)
        logger.info(f"Translated and cached string into '{target_language}'")

        return translated, False

    @staticmethod
    def translate_survey(survey_id: str, target_language: str) -> Dict[str, Any]:
        """Translate all title, description, questions, and options in a survey"""
        survey = SurveyRepository.get_by_id(survey_id)
        if not survey:
            return {}

        translated_survey = dict(survey)
        translated_survey["title"], _ = TranslationService.translate_text(survey["title"], target_language)
        translated_survey["description"], _ = TranslationService.translate_text(survey.get("description", ""), target_language)
        translated_survey["target_language"] = target_language

        translated_questions = []
        for q in survey.get("questions", []):
            q_copy = dict(q)
            q_copy["title"], _ = TranslationService.translate_text(q["title"], target_language)
            if q.get("description"):
                q_copy["description"], _ = TranslationService.translate_text(q["description"], target_language)

            opts = []
            for opt in q.get("options", []):
                if isinstance(opt, dict):
                    opt_copy = dict(opt)
                    lbl = opt_copy.get("label") or opt_copy.get("value") or ""
                    opt_copy["label"], _ = TranslationService.translate_text(lbl, target_language)
                    opts.append(opt_copy)
                elif isinstance(opt, str):
                    translated_opt, _ = TranslationService.translate_text(opt, target_language)
                    opts.append(translated_opt)
                else:
                    opts.append(str(opt))
            q_copy["options"] = opts

            translated_questions.append(q_copy)

        translated_survey["questions"] = translated_questions
        return translated_survey
