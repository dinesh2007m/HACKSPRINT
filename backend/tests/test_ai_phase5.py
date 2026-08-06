import sys
import os
from unittest.mock import patch

# Ensure backend root is in python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.services.translation_service import TranslationService
from app.services.sentiment_service import SentimentService
from app.services.topic_service import TopicService
from app.services.summary_service import SummaryService
from app.services.narrative_service import NarrativeService
from app.services.spam_service import SpamService
from app.ai.ai_queue import AIJobQueue
from app.database.ai_repository import AIRepository
from app.database.survey_repository import SurveyRepository
from app.database.question_repository import QuestionRepository
from app.database.response_repository import ResponseRepository


def test_phase5_ai_services_engine():
    print("====================================================")
    print("      RUNNING BACKEND PHASE 5 AI ENGINE TESTS       ")
    print("====================================================")

    officer_user = {
        "id": "usr-officer-01",
        "email": "officer@example.com",
        "role": "Officer",
        "department": "Department of Health & Family Welfare"
    }

    mock_questions = [
        {"id": "Q-1", "title": "Overall clinic cleanliness rating", "type": "rating"},
        {"id": "Q-2", "title": "Doctor availability feedback", "type": "textarea"}
    ]

    mock_survey = {
        "id": "SRV-849201",
        "title": "Public Health Infrastructure Survey",
        "department": "Health",
        "status": "Published",
        "questions": mock_questions
    }

    mock_responses = [
        {"id": "RSP-1", "answers": [{"answer_text": "Doctor presence at Ward 3 clinic improved dramatically."}]},
        {"id": "RSP-2", "answers": [{"answer_text": "Cleanliness of public parks is decent but water supply is low."}]}
    ]

    trans_cache = {}
    ai_jobs = {}

    def mock_get_trans(txt, target):
        k = f"{txt}:{target}"
        return trans_cache.get(k)

    def mock_cache_trans(src, target, trans, srclang="English"):
        k = f"{src}:{target}"
        trans_cache[k] = trans

    def mock_create_job(ttype):
        jid = f"JOB-{os.urandom(4).hex()}"
        rec = {"job_id": jid, "task_type": ttype, "status": "Queued", "result": None, "error": None}
        ai_jobs[jid] = rec
        return rec.copy()

    def mock_update_job(jid, status, result=None, error=None):
        if jid in ai_jobs:
            ai_jobs[jid].update({"status": status, "result": result, "error": error})

    def mock_get_job(jid):
        return ai_jobs.get(jid)

    with patch.object(AIRepository, "get_cached_translation", side_effect=mock_get_trans), \
         patch.object(AIRepository, "cache_translation", side_effect=mock_cache_trans), \
         patch.object(AIRepository, "create_job", side_effect=mock_create_job), \
         patch.object(AIRepository, "update_job", side_effect=mock_update_job), \
         patch.object(AIRepository, "get_job", side_effect=mock_get_job), \
         patch.object(SurveyRepository, "get_by_id", side_effect=lambda sid: mock_survey if sid == "SRV-849201" else None), \
         patch.object(QuestionRepository, "get_by_survey_id", side_effect=lambda sid: mock_questions if sid == "SRV-849201" else []), \
         patch.object(ResponseRepository, "get_responses", side_effect=lambda *args, **kwargs: list(mock_responses)):

        # 1. Test Multilingual Translation & Database Caching
        src_text = "Public Health Infrastructure & Primary Clinic Accessibility Survey 2026"
        trans_1, is_cached_1 = TranslationService.translate_text(src_text, "Tamil", "English")
        assert trans_1 is not None and len(trans_1) > 0, "Translation text failed"
        assert not is_cached_1, "First translation call should not be cached"
        print("[+] Multilingual Translation: SUCCESS")

        # Repeat translation to verify DB caching
        trans_2, is_cached_2 = TranslationService.translate_text(src_text, "Tamil", "English")
        assert trans_2 == trans_1, "Cached translation mismatch"
        assert is_cached_2, "Second translation call must hit DB cache"
        print("[+] Database Translation Caching: SUCCESS")

        # 2. Test Full Survey Translation Engine
        translated_survey = TranslationService.translate_survey("SRV-849201", "Hindi")
        assert translated_survey is not None and len(translated_survey["questions"]) > 0, "Survey translation failed"
        assert translated_survey["target_language"] == "Hindi", "Target language attribute missing"
        print(f"[+] Entire Survey Translation Engine: SUCCESS (Translated ID: {translated_survey['id']})")

        # 3. Test Sentiment Analysis Engine (Positive / Negative / Neutral)
        pos_text = "Doctor availability and medicine supply at Ward 3 clinic has noticeably improved this month."
        pos_res = SentimentService.analyze_text_sentiment(pos_text)
        assert pos_res["sentiment"] == "positive", f"Expected positive, got {pos_res['sentiment']}"
        assert pos_res["score"] >= 0.70, "Positive score threshold failed"

        neg_text = "Water supply pressure drops severely with dirty pipeline contamination every morning."
        neg_res = SentimentService.analyze_text_sentiment(neg_text)
        assert neg_res["sentiment"] == "negative", f"Expected negative, got {neg_res['sentiment']}"
        print("[+] Text Sentiment Analysis & Classification: SUCCESS")

        survey_snt = SentimentService.analyze_survey_sentiment("SRV-849201")
        assert "positive" in survey_snt, "Survey sentiment breakdown missing positive count"
        print(f"[+] Survey Aggregate Sentiment Analysis: SUCCESS (Overall: {survey_snt['overall_sentiment']})")

        # 4. Test Topic & Keyword Extraction Engine
        topics_res = TopicService.extract_topics("SRV-849201")
        assert len(topics_res["most_discussed_topics"]) > 0, "Topics extraction failed"
        assert len(topics_res["common_keywords"]) > 0, "Keywords extraction failed"
        print("[+] Topic & Theme Extraction Engine: SUCCESS")

        # 5. Test Executive Response Summarization
        summary_res = SummaryService.generate_summary("SRV-849201")
        assert len(summary_res["summary_text"]) > 20, "Summary generation failed"
        assert len(summary_res["key_takeaways"]) > 0, "Summary takeaways missing"
        print("[+] Response Summarization Engine: SUCCESS")

        # 6. Test Executive Narrative Governance Report Generation
        narrative_res = NarrativeService.generate_narrative("SRV-849201", "Department of Health & Family Welfare")
        assert len(narrative_res["key_findings"]) >= 3, "Narrative key findings missing"
        assert len(narrative_res["recommendations"]) >= 3, "Narrative recommendations missing"
        print("[+] Executive Narrative Governance Report: SUCCESS")

        # 7. Test Spam & Profanity Detection Engine
        spam_res = SpamService.detect_spam("asdfasdfasdfasdf 111111111")
        assert spam_res["is_spam"], "Gibberish text was not flagged as spam"
        assert spam_res["spam_score"] > 0.8, "Spam score threshold check failed"

        clean_res = SpamService.detect_spam("Doctor presence at clinic was helpful.")
        assert not clean_res["is_spam"], "Clean citizen response flagged as spam incorrectly"
        print("[+] Spam & Profanity Detection Engine: SUCCESS")

        # 8. Test Background AI Job Queue Status Tracking
        def dummy_worker(x: int):
            return {"processed_items": x * 10}

        job_record = AIJobQueue.enqueue_job("topic_extraction", dummy_worker, 5)
        assert job_record["status"] == "Completed", f"Expected Completed status, got {job_record['status']}"
        assert job_record["result"]["processed_items"] == 50, "Background job result mismatch"
        print(f"[+] Background AI Job Queue & Status Tracker: SUCCESS (Job ID: {job_record['job_id']})")

    print("\n====================================================")
    print("    ALL BACKEND PHASE 5 AI ENGINE TESTS PASSED!     ")
    print("====================================================\n")


if __name__ == "__main__":
    test_phase5_ai_services_engine()

