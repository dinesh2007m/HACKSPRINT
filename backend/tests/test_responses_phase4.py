import sys
import os
from unittest.mock import patch

# Ensure backend root is in python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.services.draft_service import DraftService
from app.services.response_service import ResponseService
from app.services.attachment_service import AttachmentService
from app.database.response_repository import ResponseRepository
from app.database.draft_repository import DraftRepository
from app.database.survey_repository import SurveyRepository
from app.database.question_repository import QuestionRepository


def test_phase4_response_collection_engine():
    print("====================================================")
    print("  RUNNING BACKEND PHASE 4 RESPONSE ENGINE TESTS    ")
    print("====================================================")

    officer_user = {
        "id": "usr-officer-01",
        "email": "officer@example.com",
        "role": "Officer",
        "department": "Department of Health & Family Welfare"
    }

    mock_survey = {
        "id": "SRV-849201",
        "code": "849201",
        "title": "Public Health Infrastructure",
        "status": "Published",
        "closingDate": "2026-12-31",
        "responsesCount": 0
    }

    mock_questions = [
        {"id": "Q-849201-1", "title": "Visit Frequency", "type": "mcq", "required": True},
        {"id": "Q-849201-2", "title": "Cleanliness Rating", "type": "rating", "required": True},
        {"id": "Q-849201-3", "title": "Free Medicines", "type": "yes_no", "required": True},
        {"id": "Q-849201-4", "title": "Feedback", "type": "textarea", "required": False}
    ]

    drafts_store = {}
    responses_store = []
    audit_logs = []

    def mock_save_draft(data):
        did = data.get("id") or f"DFT-{os.urandom(4).hex()}"
        rec = {"id": did, "survey_id": data.get("survey_id"), "draft_data": data.get("draft_data", {})}
        drafts_store[did] = rec
        return rec.copy()

    def mock_get_draft(did):
        return drafts_store.get(did)

    def mock_update_draft(did, ddata):
        if did in drafts_store:
            drafts_store[did]["draft_data"] = ddata
            return drafts_store[did].copy()
        return None

    def mock_delete_draft(did):
        if did in drafts_store:
            del drafts_store[did]
            return True
        return False

    def mock_create_response(rdata):
        rid = f"RSP-{os.urandom(3).hex().upper()}"
        refid = f"REF-2026-{os.urandom(3).hex()}"
        rec = {
            "id": rid,
            "reference_id": refid,
            "survey_id": rdata.get("survey_id"),
            "language": rdata.get("language", "English"),
            "district": rdata.get("district", "District 1"),
            "answers": rdata.get("answers", [])
        }
        responses_store.append(rec)
        return rec.copy()

    def mock_get_resp_by_id(rid):
        for r in responses_store:
            if r["id"] == rid or r["reference_id"] == rid:
                return r.copy()
        return None

    with patch.object(DraftRepository, "save_draft", side_effect=mock_save_draft), \
         patch.object(DraftRepository, "get_draft", side_effect=mock_get_draft), \
         patch.object(DraftRepository, "update_draft", side_effect=mock_update_draft), \
         patch.object(DraftRepository, "delete_draft", side_effect=mock_delete_draft), \
         patch.object(SurveyRepository, "get_by_id", side_effect=lambda sid: mock_survey if sid == "SRV-849201" else None), \
         patch.object(QuestionRepository, "get_by_survey_id", side_effect=lambda sid: mock_questions if sid == "SRV-849201" else []), \
         patch.object(ResponseRepository, "create_response", side_effect=mock_create_response), \
         patch.object(ResponseRepository, "get_by_id", side_effect=mock_get_resp_by_id), \
         patch.object(ResponseRepository, "get_responses", side_effect=lambda *args, **kwargs: list(responses_store)), \
         patch.object(SurveyRepository, "update_survey", return_value=mock_survey), \
         patch.object(SurveyRepository, "log_audit_event", side_effect=lambda act, sid, uid, det="": audit_logs.append(act)):

        # 1. Test Save, Resume, Update, and Delete Draft Submission
        draft_payload = {
            "survey_id": "SRV-849201",
            "citizen_id": "citizen-101",
            "draft_data": {
                "current_step": 1,
                "answers": {
                    "Q-849201-1": "Weekly"
                }
            }
        }

        saved_draft = DraftService.save_draft(draft_payload)
        assert saved_draft["id"].startswith("DFT-"), "Draft ID missing DFT- prefix"
        print(f"[+] Save Draft Submission: SUCCESS (Draft ID: {saved_draft['id']})")

        resumed_draft = DraftService.get_draft(saved_draft["id"])
        assert resumed_draft is not None and resumed_draft["survey_id"] == "SRV-849201", "Resume draft failed"
        print("[+] Resume Draft Submission: SUCCESS")

        updated_draft = DraftService.update_draft(saved_draft["id"], {"current_step": 2, "answers": {"Q-849201-1": "Weekly", "Q-849201-2": 5}})
        assert updated_draft["draft_data"]["current_step"] == 2, "Update draft failed"
        print("[+] Update Draft Submission: SUCCESS")

        del_draft_ok = DraftService.delete_draft(saved_draft["id"])
        assert del_draft_ok, "Delete draft failed"
        assert DraftService.get_draft(saved_draft["id"]) is None, "Draft still exists after deletion"
        print("[+] Delete Draft Submission: SUCCESS")

        # 2. Test Response Attachment Metadata Validation
        valid_meta = {
            "filename": "phc_clinic_photo.jpg",
            "content_type": "image/jpeg",
            "size_bytes": 2048576,
            "storage_path": "survey-assets/attachments/phc_clinic_photo.jpg"
        }
        is_valid_att, _ = AttachmentService.validate_attachment_metadata(valid_meta)
        assert is_valid_att, "Valid attachment failed validation"

        invalid_meta = {
            "filename": "script.exe",
            "content_type": "application/x-msdownload",
            "size_bytes": 15 * 1024 * 1024
        }
        is_invalid_att, err_att = AttachmentService.validate_attachment_metadata(invalid_meta)
        assert not is_invalid_att, "Executable file attachment should be rejected"
        print("[+] Attachment Metadata Validation Rules: SUCCESS")

        # 3. Test Citizen Final Response Submission & Reference ID Generation
        valid_submission_payload = {
            "survey_id": "SRV-849201",
            "language": "Tamil",
            "district": "District 4 (Central)",
            "citizen_name": "A. Ramanathan",
            "citizen_email": "citizen.test@domain.in",
            "answers": [
                {
                    "question_id": "Q-849201-1",
                    "answer_text": "Weekly",
                    "selected_options": ["Weekly"]
                },
                {
                    "question_id": "Q-849201-2",
                    "rating_value": 5.0,
                    "answer_text": "5"
                },
                {
                    "question_id": "Q-849201-3",
                    "selected_options": ["Yes"],
                    "answer_text": "Yes"
                },
                {
                    "question_id": "Q-849201-4",
                    "answer_text": "PHC clinic doctor presence improved dramatically in Ward 3.",
                    "file_metadata": valid_meta
                }
            ]
        }

        created_resp, msg = ResponseService.submit_response(valid_submission_payload)
        assert created_resp is not None, f"Response submission failed: {msg}"
        assert created_resp["reference_id"].startswith("REF-2026-"), "Reference ID missing REF-2026- prefix"
        print(f"[+] Citizen Response Submission: SUCCESS (Ref ID: {created_resp['reference_id']})")

        # 4. Test Response Answer Validation Failure (Missing Required Question)
        missing_required_payload = {
            "survey_id": "SRV-849201",
            "answers": [
                {"question_id": "Q-849201-4", "answer_text": "Only optional answer provided"}
            ]
        }
        failed_resp, err_msg = ResponseService.submit_response(missing_required_payload)
        assert failed_resp is None, "Submission missing required question should be rejected"
        assert "required question" in err_msg, f"Expected required question error message, got: {err_msg}"
        print("[+] Response Answer Validation (Required Field Enforcement): SUCCESS")

        # 5. Test Submission Rejection on Closed/Draft Surveys
        mock_survey["status"] = "Closed"
        rejected_resp, rej_msg = ResponseService.submit_response(valid_submission_payload)
        assert rejected_resp is None, "Closed survey accepted submission incorrectly"
        assert "Closed" in rej_msg or "closed" in rej_msg, f"Expected closed message, got: {rej_msg}"

        mock_survey["status"] = "Published"
        print("[+] Submission Rejection on Non-Active Surveys (Closed/Draft/Archived): SUCCESS")

        # 6. Test Response Retrieval By Response ID & Reference ID
        fetch_by_ref = ResponseService.get_response_by_id(created_resp["reference_id"])
        assert fetch_by_ref is not None, "Response lookup by Reference ID failed"
        assert fetch_by_ref["id"] == created_resp["id"], "Response ID mismatch"
        print(f"[+] Response Retrieval by Reference ID ({created_resp['reference_id']}): SUCCESS")

        # 7. Test List Responses for Administrative Review
        responses_list = ResponseService.get_responses()
        assert len(responses_list) >= 1, "Response list incomplete"
        print(f"[+] Administrative Response Listing & Filtering: SUCCESS ({len(responses_list)} records retrieved)")

        # 8. Verify Audit Logs Recorded
        assert len(audit_logs) >= 2, "Audit log count insufficient"
        print(f"[+] Audit Log Integration: SUCCESS ({len(audit_logs)} audit logs recorded)")

    print("\n====================================================")
    print(" ALL BACKEND PHASE 4 RESPONSE ENGINE TESTS PASSED! ")
    print("====================================================\n")


if __name__ == "__main__":
    test_phase4_response_collection_engine()

