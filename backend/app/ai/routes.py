import logging
from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from app.schemas.ai_schema import (
    TranslationRequest, TranslationResponse,
    SentimentRequest, SentimentResponse,
    TopicRequest, TopicResponse,
    SummaryRequest, SummaryResponse,
    NarrativeRequest, NarrativeResponse,
    SpamRequest, SpamResponse,
    AIJobResponse
)
from app.services.translation_service import TranslationService
from app.services.sentiment_service import SentimentService
from app.services.topic_service import TopicService
from app.services.summary_service import SummaryService
from app.services.narrative_service import NarrativeService
from app.services.spam_service import SpamService
from app.database.ai_repository import AIRepository
from app.ai.ai_queue import AIJobQueue
from app.dependencies.auth_deps import get_current_officer

logger = logging.getLogger("smart_survey.ai_routes")

router = APIRouter(tags=["AI & Translation"])


@router.post(
    "/translate",
    response_model=TranslationResponse,
    summary="Translate Text",
    description="Translate text string into target regional language with automatic database caching."
)
@router.post(
    "/ai/translate",
    response_model=TranslationResponse,
    include_in_schema=False
)
def translate_text(payload: TranslationRequest):
    translated, is_cached = TranslationService.translate_text(
        payload.text, 
        payload.target_language, 
        payload.source_language or "English"
    )
    return {
        "source_text": payload.text,
        "translated_text": translated,
        "target_language": payload.target_language,
        "source_language": payload.source_language or "English",
        "cached": is_cached
    }


@router.post(
    "/surveys/{survey_id}/translate",
    summary="Translate Entire Survey",
    description="Translate full survey title, description, questions, and options into target regional language."
)
def translate_survey(survey_id: str, body: dict):
    target_lang = body.get("target_language") or body.get("targetLanguage") or "Tamil"
    translated = TranslationService.translate_survey(survey_id, target_lang)
    if not translated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Survey '{survey_id}' not found.",
        )
    return translated


@router.post(
    "/ai/sentiment",
    response_model=SentimentResponse,
    summary="Analyze Text Sentiment",
    description="Classify text sentiment into positive, neutral, or negative with confidence score."
)
def analyze_text_sentiment(payload: SentimentRequest):
    return SentimentService.analyze_text_sentiment(payload.text)


@router.post(
    "/surveys/{survey_id}/sentiment",
    summary="Analyze Survey Sentiment",
    description="Aggregate and analyze sentiment scores across all citizen responses for a survey."
)
def analyze_survey_sentiment(survey_id: str, body: Optional[dict] = None):
    text = body.get("text") if body else None
    if text:
        return SentimentService.analyze_text_sentiment(text)
    return SentimentService.analyze_survey_sentiment(survey_id)


@router.post(
    "/ai/topics",
    response_model=TopicResponse,
    summary="Extract Topics & Keywords",
    description="Extract top discussed topics, key themes, and citizen issues from survey responses."
)
def extract_topics(payload: TopicRequest):
    return TopicService.extract_topics(payload.survey_id, payload.text_list)


@router.post(
    "/ai/summary",
    response_model=SummaryResponse,
    summary="Generate Response Summary",
    description="Generate concise executive summary and key takeaways from responses."
)
def generate_summary(payload: SummaryRequest):
    return SummaryService.generate_summary(payload.survey_id, payload.responses_sample)


@router.post(
    "/ai/narrative",
    response_model=NarrativeResponse,
    summary="Generate Executive Narrative Report",
    description="Generate structured executive narrative report (Department Summary, Key Findings, Recommendations)."
)
def generate_narrative(payload: NarrativeRequest, current_user: dict = Depends(get_current_officer)):
    return NarrativeService.generate_narrative(payload.survey_id, payload.department)


@router.post(
    "/ai/spam",
    response_model=SpamResponse,
    summary="Detect Spam & Profanity",
    description="Analyze text for repeated characters, gibberish, and spam likelihood."
)
def detect_spam(payload: SpamRequest):
    return SpamService.detect_spam(payload.text)


@router.get(
    "/ai/jobs/{job_id}",
    response_model=AIJobResponse,
    summary="Check AI Background Job Status",
    description="Fetch current execution status and result payload of a background AI job."
)
def get_job_status(job_id: str):
    job = AIRepository.get_job(job_id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"AI Job ID '{job_id}' not found.",
        )
    return job
