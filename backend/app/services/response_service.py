import logging
import os
import re
from typing import Dict, Any, List, Tuple, Optional
from datetime import datetime
from app.database.survey_repository import SurveyRepository
from app.database.question_repository import QuestionRepository
from app.database.response_repository import ResponseRepository
from app.services.attachment_service import AttachmentService

logger = logging.getLogger("smart_survey.response_service")

LANGUAGE_CODE_TO_NAME = {
    "en": "English",
    "hi": "Hindi",
    "ta": "Tamil",
    "te": "Telugu",
    "ml": "Malayalam",
    "mr": "Marathi",
    "bn": "Bengali",
}


class ResponseService:
    """Business logic service for response submission, validation, and retrieval"""

    @staticmethod
    def validate_submission_eligibility(survey_id: str) -> Tuple[bool, str, Optional[Dict[str, Any]]]:
        """Verify survey exists, is Published, and closing date has not passed"""
        survey = SurveyRepository.get_by_id(survey_id)
        if not survey:
            return False, f"Survey ID '{survey_id}' does not exist.", None

        if survey.get("status") != "Published":
            return False, f"Survey '{survey.get('title')}' is currently {survey.get('status')} and not accepting responses.", None

        closing_date_str = survey.get("closingDate")
        if closing_date_str:
            try:
                closing_dt = datetime.strptime(closing_date_str, "%Y-%m-%d")
                if closing_dt < datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0):
                    return False, "This survey has closed and no longer accepts submissions.", None
            except ValueError:
                pass

        return True, "", survey

    @staticmethod
    def normalize_language(language: Optional[str], language_used: Optional[str] = None) -> str:
        if language and language.strip():
            return language.strip()
        if language_used:
            code = language_used.strip().lower()
            return LANGUAGE_CODE_TO_NAME.get(code, language_used)
        return "English"

    @staticmethod
    def normalize_answers_payload(answers_raw: Any, questions: List[dict]) -> List[dict]:
        """Convert frontend map `{ questionId: value }` into backend answer records."""
        if isinstance(answers_raw, list):
            return [a if isinstance(a, dict) else {"question_id": "", "answer_text": str(a)} for a in answers_raw]
        if not isinstance(answers_raw, dict):
            return []

        question_by_id = {q.get("id"): q for q in questions if q.get("id")}
        normalized: List[dict] = []

        for question_id, value in answers_raw.items():
            question = question_by_id.get(question_id, {})
            question_type = question.get("type") or question.get("question_type", "text")
            entry: Dict[str, Any] = {"question_id": question_id}

            if question_type in ("mcq", "yes_no", "dropdown"):
                selected = value if isinstance(value, list) else [value]
                entry["selected_options"] = [str(v) for v in selected if v is not None and str(v).strip()]
                entry["answer_text"] = entry["selected_options"][0] if entry["selected_options"] else ""
            elif question_type == "checkbox":
                selected = value if isinstance(value, list) else [value]
                entry["selected_options"] = [str(v) for v in selected if v is not None and str(v).strip()]
                entry["answer_text"] = ", ".join(entry["selected_options"])
            elif question_type == "rating":
                try:
                    entry["rating_value"] = float(value)
                except (TypeError, ValueError):
                    entry["rating_value"] = None
                entry["answer_text"] = str(value) if value is not None else ""
            else:
                entry["answer_text"] = str(value).strip() if value is not None else ""

            normalized.append(entry)

        return normalized

    @staticmethod
    def validate_answers(questions: List[dict], submitted_answers: List[dict]) -> Tuple[bool, List[str]]:
        """Validate answer payloads against question constraints"""
        errors = []
        answer_map = {a.get("question_id"): a for a in submitted_answers}

        for q in questions:
            q_id = q.get("id")
            q_title = q.get("title", f"Question {q_id}")
            q_type = q.get("type", "text")
            is_required = q.get("required", True)
            ans = answer_map.get(q_id)

            # 1. Required Check
            if is_required:
                has_text = ans and ans.get("answer_text") and str(ans.get("answer_text")).strip()
                has_opts = ans and ans.get("selected_options") and len(ans.get("selected_options")) > 0
                has_rating = ans and ans.get("rating_value") is not None
                has_file = ans and ans.get("file_metadata") is not None

                if not (has_text or has_opts or has_rating or has_file):
                    errors.append(f"'{q_title}' is a required question.")
                    continue

            if not ans:
                continue

            # 2. Email Validation
            if q_type == "email" and ans.get("answer_text"):
                email_val = str(ans.get("answer_text")).strip()
                if not re.match(r"^[\w\.-]+@[\w\.-]+\.\w+$", email_val):
                    errors.append(f"Invalid email address provided for '{q_title}'.")

            # 3. Phone Validation
            if q_type == "phone" and ans.get("answer_text"):
                phone_val = str(ans.get("answer_text")).strip()
                if not re.match(r"^\+?[\d\s\-]{7,15}$", phone_val):
                    errors.append(f"Invalid phone number provided for '{q_title}'.")

            # 4. Rating Validation
            if q_type == "rating" and ans.get("rating_value") is not None:
                rating = float(ans.get("rating_value"))
                if rating < 1 or rating > 5:
                    errors.append(f"Rating for '{q_title}' must be between 1 and 5.")

            # 5. File Attachment Metadata Validation
            if ans.get("file_metadata"):
                is_att_valid, att_err = AttachmentService.validate_attachment_metadata(ans["file_metadata"])
                if not is_att_valid:
                    errors.append(f"Attachment error for '{q_title}': {att_err}")

        return len(errors) == 0, errors

    @staticmethod
    def submit_response(payload: dict, user_id: str = "citizen-anon") -> Tuple[Optional[Dict[str, Any]], str]:
        """Process and record final citizen response submission"""
        survey_id = payload.get("survey_id")

        # 1. Check eligibility
        is_eligible, err_msg, survey = ResponseService.validate_submission_eligibility(survey_id)
        if not is_eligible:
            return None, err_msg

        # 2. Fetch questions and validate answers
        questions = QuestionRepository.get_by_survey_id(survey_id)
        submitted_answers = ResponseService.normalize_answers_payload(
            payload.get("answers", []),
            questions,
        )
        is_valid, validation_errors = ResponseService.validate_answers(questions, submitted_answers)

        if not is_valid:
            return None, f"Response validation failed: {'; '.join(validation_errors)}"

        # 3. Generate Reference ID
        code_part = survey.get("code", "2026")
        rand_part = str(int(os.urandom(3).hex(), 16))[:6]
        reference_id = f"REF-2026-{code_part}-{rand_part}"

        resp_payload = {
            "survey_id": survey_id,
            "reference_id": reference_id,
            "language": ResponseService.normalize_language(
                payload.get("language"),
                payload.get("language_used"),
            ),
            "district": payload.get("district", "District 1"),
            "citizen_name": payload.get("citizen_name", "Anonymous Citizen"),
            "citizen_email": payload.get("citizen_email"),
            "citizen_phone": payload.get("citizen_phone"),
            "answers": submitted_answers,
        }

        # 4. Save response in DB
        created_response = ResponseRepository.create_response(resp_payload)

        # 5. Record attachment metadata
        for ans in submitted_answers:
            if ans.get("file_metadata"):
                AttachmentService.record_attachment(created_response["id"], ans.get("question_id", ""), ans["file_metadata"])

        # 6. Increment survey responsesCount
        SurveyRepository.update_survey(survey_id, {"responsesCount": survey.get("responsesCount", 0) + 1})

        # 7. Audit log
        SurveyRepository.log_audit_event("SUBMIT_RESPONSE", survey_id, user_id, f"Submitted response Ref: {reference_id}")
        logger.info(f"Response {created_response['id']} (Ref: {reference_id}) submitted for survey {survey_id}")

        return created_response, "Response submitted successfully."

    @staticmethod
    def get_response_by_id(response_id: str) -> Optional[Dict[str, Any]]:
        """Fetch response details by ID or Reference ID"""
        return ResponseRepository.get_by_id(response_id)

    @staticmethod
    def get_responses(survey_id: str = "ALL", status: str = "ALL", department: str = "ALL") -> List[Dict[str, Any]]:
        """Fetch response records for dashboard and administrative review"""
        return ResponseRepository.get_responses(survey_id, status, department)
