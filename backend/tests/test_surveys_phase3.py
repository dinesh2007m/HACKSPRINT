import sys
import os
from unittest.mock import patch, MagicMock

# Ensure backend root is in python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.services.survey_service import SurveyService
from app.services.question_service import QuestionService
from app.services.publish_service import PublishService
from app.services.validation_service import ValidationService
from app.database.survey_repository import SurveyRepository
from app.database.question_repository import QuestionRepository
from fastapi import HTTPException


def test_phase3_survey_management():
    print("====================================================")
    print("    RUNNING BACKEND PHASE 3 SURVEY ENGINE TESTS    ")
    print("====================================================")

    officer_user = {
        "id": "usr-officer-01",
        "email": "officer@example.com",
        "role": "Officer",
        "department": "Department of Health & Family Welfare"
    }

    admin_user = {
        "id": "usr-admin-01",
        "email": "admin@example.com",
        "role": "Institution Admin",
        "department": "Department of Public Governance"
    }

    surveys_store = [
        {
            "id": "SRV-849201",
            "code": "849201",
            "title": "Public Health Infrastructure & Primary Clinic Accessibility Survey 2026",
            "description": "Evaluating local PHC staffing.",
            "department": "Department of Health & Family Welfare",
            "category": "Healthcare",
            "baseLanguage": "English",
            "supportedLanguages": ["English", "Tamil"],
            "status": "Published",
            "createdDate": "2026-08-01",
            "closingDate": "2026-08-30",
            "responsesCount": 10,
            "estimated_duration_minutes": 5,
        },
        {
            "id": "SRV-310948",
            "code": "310948",
            "title": "Urban Water Supply & Sanitation",
            "description": "Water quality feedback.",
            "department": "Municipal Administration",
            "category": "Civic Infrastructure",
            "baseLanguage": "English",
            "supportedLanguages": ["English"],
            "status": "Published",
            "createdDate": "2026-07-28",
            "closingDate": "2026-09-15",
            "responsesCount": 5,
            "estimated_duration_minutes": 7,
        }
    ]
    questions_store = {}
    audit_logs = []

    def mock_get_surveys(search="", status="ALL", category="ALL", department="ALL"):
        res = list(surveys_store)
        if status != "ALL":
            res = [s for s in res if s.get("status") == status]
        for s in res:
            s["questions"] = questions_store.get(s["id"], [])
        return res

    def mock_get_by_id(sid):
        for s in surveys_store:
            if s["id"] == sid:
                s_c = dict(s)
                s_c["questions"] = questions_store.get(sid, [])
                return s_c
        return None

    def mock_get_by_code(code):
        for s in surveys_store:
            if s["code"] == code or s["id"] == code:
                s_c = dict(s)
                s_c["questions"] = questions_store.get(code, [])
                return s_c
        return None

    def mock_create_survey(data):
        c = data.get("code", "123456")
        sid = data.get("id", f"SRV-{c}")
        new_s = {
            "id": sid,
            "code": c,
            "title": data.get("title", "New"),
            "description": data.get("description", ""),
            "department": data.get("department", "Governance"),
            "category": data.get("category", "General"),
            "baseLanguage": data.get("baseLanguage", "English"),
            "supportedLanguages": data.get("supportedLanguages", ["English"]),
            "status": data.get("status", "Draft"),
            "responsesCount": 0,
            "createdDate": "2026-08-06",
            "closingDate": data.get("closingDate", "2026-12-31"),
            "estimated_duration_minutes": data.get("estimated_duration_minutes", 5),
        }
        surveys_store.insert(0, new_s)
        qs = []
        for idx, q in enumerate(data.get("questions", [])):
            q["order"] = idx + 1
            created_q = mock_create_q(sid, q)
            qs.append(created_q)
        new_s["questions"] = qs
        return new_s

    def mock_update_survey(sid, fields):
        for s in surveys_store:
            if s["id"] == sid:
                s.update(fields)
                s_c = dict(s)
                s_c["questions"] = questions_store.get(sid, [])
                return s_c
        return None

    def mock_create_q(sid, qdata):
        qid = qdata.get("id") or f"Q-{sid}-{len(questions_store.get(sid, []))+1}"
        new_q = {
            "id": qid,
            "survey_id": sid,
            "title": qdata.get("title", "Q Title"),
            "type": qdata.get("type", "text"),
            "required": qdata.get("required", True),
            "order": qdata.get("order", 1),
            "options": qdata.get("options", []),
        }
        if sid not in questions_store:
            questions_store[sid] = []
        questions_store[sid].append(new_q)
        return new_q

    def mock_get_q_by_sid(sid):
        return questions_store.get(sid, []).copy()

    def mock_log_audit(act, sid, uid, det=""):
        audit_logs.append({"action": act, "survey_id": sid, "user_id": uid, "details": det})

    with patch.object(SurveyRepository, "get_surveys", side_effect=mock_get_surveys), \
         patch.object(SurveyRepository, "get_by_id", side_effect=mock_get_by_id), \
         patch.object(SurveyRepository, "get_by_code", side_effect=mock_get_by_code), \
         patch.object(SurveyRepository, "create_survey", side_effect=mock_create_survey), \
         patch.object(SurveyRepository, "update_survey", side_effect=mock_update_survey), \
         patch.object(SurveyRepository, "delete_survey", side_effect=lambda sid: mock_update_survey(sid, {"status": "Archived"}) is not None), \
         patch.object(SurveyRepository, "log_audit_event", side_effect=mock_log_audit), \
         patch.object(QuestionRepository, "create_question", side_effect=mock_create_q), \
         patch.object(QuestionRepository, "get_by_survey_id", side_effect=mock_get_q_by_sid), \
         patch.object(QuestionRepository, "update_orders", return_value=True):

        # 1. Test Fetch Initial Surveys List
        surveys = SurveyService.get_surveys()
        assert len(surveys) >= 2, "Initial survey list incomplete"
        print(f"[+] List Surveys: SUCCESS ({len(surveys)} surveys loaded)")

        # 2. Test Get Survey By Unique Access Code
        code_survey = SurveyService.get_by_code("849201")
        assert code_survey is not None, "Survey lookup by code 849201 failed"
        assert code_survey["id"] == "SRV-849201", "Survey ID mismatch by code"
        print("[+] Get Survey By 6-Digit Access Code: SUCCESS")

        # 3. Test Create Survey with Questions and Options
        new_survey_req = {
            "title": "Clean City & Sanitation Drive Survey 2026",
            "description": "Gathering citizen feedback on waste segregation and collection timings.",
            "department": "Municipal Corporation",
            "category": "Civic Infrastructure",
            "baseLanguage": "English",
            "supportedLanguages": ["English", "Tamil"],
            "closingDate": "2026-12-31",
            "estimated_duration_minutes": 5,
            "questions": [
                {
                    "title": "How often is doorstep garbage collected in your locality?",
                    "type": "mcq",
                    "required": True,
                    "options": [
                        {"label": "Daily", "value": "daily"},
                        {"label": "Alternate Days", "value": "alternate"},
                        {"label": "Irregular", "value": "irregular"}
                    ]
                },
                {
                    "title": "Rate the cleanliness of public parks in your ward",
                    "type": "rating",
                    "required": True
                }
            ]
        }

        created_s = SurveyService.create_survey(new_survey_req, user_id=officer_user["id"])
        assert created_s["id"].startswith("SRV-"), "Created survey missing SRV- prefix"
        assert len(created_s["questions"]) == 2, "Created survey questions count mismatch"
        assert created_s["status"] == "Draft", "Newly created survey status should be Draft"
        print(f"[+] Create Survey & Question Builder: SUCCESS (Created ID: {created_s['id']}, Code: {created_s['code']})")

        # 4. Test Add Question to Survey
        new_q_payload = {
            "title": "Specify any chronic drainage overflow points",
            "type": "textarea",
            "required": False,
            "placeholder": "Enter street name or landmark..."
        }
        added_q = QuestionService.add_question(created_s["id"], new_q_payload, user_id=officer_user["id"])
        assert added_q["id"] is not None, "Add question failed"
        print(f"[+] Add Question to Survey: SUCCESS (Question ID: {added_q['id']})")

        # 5. Test Bulk Reorder Questions
        questions_before = QuestionRepository.get_by_survey_id(created_s["id"])
        assert len(questions_before) == 3, "Expected 3 questions in survey"

        reorder_payload = [
            {"id": questions_before[2]["id"], "order": 1},
            {"id": questions_before[0]["id"], "order": 2},
            {"id": questions_before[1]["id"], "order": 3},
        ]
        reorder_success = QuestionService.reorder_questions(reorder_payload, user_id=officer_user["id"])
        assert reorder_success, "Question reordering failed"
        print("[+] Bulk Reorder Questions: SUCCESS")

        # 6. Test Pre-Publish Validation Engine
        invalid_s = {"id": "SRV-TEST", "title": "", "questions": [{"title": "Q1"}]}
        is_val, errs = ValidationService.validate_survey_for_publish(invalid_s)
        assert not is_val, "Validation should have failed for empty title"

        valid_survey = SurveyService.get_by_id(created_s["id"])
        is_val_ok, errs_ok = ValidationService.validate_survey_for_publish(valid_survey)
        assert is_val_ok, f"Validation failed unexpectedly: {errs_ok}"
        print("[+] Pre-Publish Rule Validation Engine: SUCCESS")

        # 7. Test Lifecycle State Machine (Draft -> Published -> Closed -> Archived)
        pub_s, msg = PublishService.publish_survey(created_s["id"], user_id=officer_user["id"])
        assert pub_s is not None and pub_s["status"] == "Published", "Publish survey failed"
        print("[+] Publish Survey Lifecycle Transition (Draft -> Published): SUCCESS")

        closed_s, msg_c = PublishService.close_survey(created_s["id"], user_id=officer_user["id"])
        assert closed_s is not None and closed_s["status"] == "Closed", "Close survey failed"
        print("[+] Close Survey Lifecycle Transition (Published -> Closed): SUCCESS")

        # 8. Test Deep Survey Duplication Engine
        dup_s = SurveyService.duplicate_survey(created_s["id"], user_id=officer_user["id"])
        assert dup_s is not None, "Survey duplication failed"
        assert dup_s["id"] != created_s["id"], "Duplicated survey must have a new ID"
        assert dup_s["code"] != created_s["code"], "Duplicated survey must have a new 6-digit access code"
        assert dup_s["status"] == "Draft", "Duplicated survey status must be Draft"
        assert "(Copy)" in dup_s["title"], "Duplicated title suffix missing"
        assert len(dup_s["questions"]) == 3, "Duplicated questions count mismatch"
        print(f"[+] Deep Copy Survey & Questions Engine: SUCCESS (New ID: {dup_s['id']}, Code: {dup_s['code']})")

        # 9. Test Soft Delete / Archive Survey
        arch_s, msg_a = PublishService.archive_survey(dup_s["id"], user_id=admin_user["id"])
        assert arch_s is not None and arch_s["status"] == "Archived", "Archive survey failed"
        print("[+] Soft Delete / Archive Survey: SUCCESS")

        # 10. Verify Audit Log Integration
        assert len(audit_logs) >= 5, "Audit log entries missing"
        print(f"[+] Audit Log Integration: SUCCESS ({len(audit_logs)} audit logs recorded)")

    print("\n====================================================")
    print("  ALL BACKEND PHASE 3 SURVEY ENGINE TESTS PASSED!   ")
    print("====================================================\n")


if __name__ == "__main__":
    test_phase3_survey_management()

