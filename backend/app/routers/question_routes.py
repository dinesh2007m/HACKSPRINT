import logging
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas.question_schema import QuestionCreate, QuestionUpdate, QuestionResponse, QuestionOrderUpdate
from app.services.question_service import QuestionService
from app.database.question_repository import QuestionRepository
from app.dependencies.auth_deps import get_current_officer

logger = logging.getLogger("smart_survey.question_routes")

router = APIRouter(prefix="", tags=["Questions"])


@router.post(
    "/surveys/{survey_id}/questions", 
    response_model=QuestionResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Add Question to Survey",
    description="Add a new question prompt and options to a survey."
)
def add_question(
    survey_id: str, 
    payload: QuestionCreate, 
    current_user: dict = Depends(get_current_officer)
):
    user_id = current_user.get("id", "system")
    created = QuestionService.add_question(survey_id, payload.model_dump(), user_id=user_id)
    return created


@router.put(
    "/questions/{question_id}", 
    response_model=QuestionResponse,
    summary="Update Question",
    description="Update question title, type, prompt attributes, or options."
)
def update_question(
    question_id: str, 
    payload: QuestionUpdate, 
    current_user: dict = Depends(get_current_officer)
):
    user_id = current_user.get("id", "system")
    update_data = {k: v for k, v in payload.model_dump().items() if v is not None}
    
    updated = QuestionService.update_question(question_id, update_data, user_id=user_id)
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Question ID '{question_id}' not found.",
        )
    return updated


@router.delete(
    "/questions/{question_id}", 
    summary="Delete Question",
    description="Remove a question from its parent survey."
)
def delete_question(
    question_id: str, 
    current_user: dict = Depends(get_current_officer)
):
    user_id = current_user.get("id", "system")
    success = QuestionService.delete_question(question_id, user_id=user_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Question '{question_id}' not found.",
        )
    return {"success": True, "message": f"Question '{question_id}' deleted."}


@router.post(
    "/questions/{question_id}/duplicate", 
    response_model=QuestionResponse,
    summary="Duplicate Question",
    description="Duplicate a question and its options."
)
def duplicate_question(
    question_id: str, 
    current_user: dict = Depends(get_current_officer)
):
    user_id = current_user.get("id", "system")
    q_to_copy = QuestionRepository.get_by_id(question_id)

    if not q_to_copy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Question '{question_id}' not found.",
        )

    copy_payload = dict(q_to_copy)
    copy_payload.pop("id", None)
    copy_payload["title"] = f"{q_to_copy['title']} (Copy)"
    copy_payload["order"] = q_to_copy.get("order", 1) + 1

    duplicated = QuestionService.add_question(q_to_copy["survey_id"], copy_payload, user_id=user_id)
    return duplicated


@router.put(
    "/questions/order", 
    summary="Bulk Reorder Questions",
    description="Update question display position order across a survey."
)
def reorder_questions(
    payload: QuestionOrderUpdate, 
    current_user: dict = Depends(get_current_officer)
):
    user_id = current_user.get("id", "system")
    QuestionService.reorder_questions(payload.questions_order, user_id=user_id)
    return {"success": True, "message": "Question ordering updated."}
