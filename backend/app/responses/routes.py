import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas.response_schema import ResponseSubmitBody, ResponseUpdate, ResponseDetailResponse
from app.services.response_service import ResponseService
from app.dependencies.auth_deps import get_current_officer, get_current_admin

logger = logging.getLogger("smart_survey.response_routes")

router = APIRouter(tags=["Responses"])


@router.post(
    "/surveys/{survey_id}/responses", 
    status_code=status.HTTP_201_CREATED,
    summary="Submit Citizen Survey Response",
    description="Submit final answers for a published survey and generate a unique Reference ID."
)
def submit_response(survey_id: str, payload: ResponseSubmitBody):
    data = payload.model_dump(exclude_none=True)
    data["survey_id"] = survey_id

    created, msg = ResponseService.submit_response(data)
    if not created:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=msg,
        )
    return {
        "success": True,
        "message": "Survey response submitted successfully.",
        "referenceId": created["reference_id"],
        "id": created["id"],
        "submittedAt": created["submitted_at"],
    }


@router.get(
    "/responses/{response_id}", 
    summary="Get Response Details",
    description="Retrieve response answers by Response ID or Reference ID."
)
def get_response_by_id(response_id: str):
    record = ResponseService.get_response_by_id(response_id)
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Response or Reference ID '{response_id}' not found.",
        )
    return record


@router.get(
    "/responses", 
    summary="List Response Records",
    description="List submitted survey responses for administrative review and analysis."
)
def list_responses(
    survey_id: str = "ALL", 
    status_filter: str = "ALL", 
    department: str = "ALL",
    current_user: dict = Depends(get_current_officer)
):
    return ResponseService.get_responses(survey_id, status_filter, department)


@router.put(
    "/responses/{response_id}", 
    summary="Update Response Status",
    description="Update submission status or reviewer notes."
)
def update_response(
    response_id: str, 
    payload: ResponseUpdate, 
    current_user: dict = Depends(get_current_officer)
):
    update_data = {k: v for k, v in payload.model_dump().items() if v is not None}
    from app.database.response_repository import ResponseRepository
    updated = ResponseRepository.update_response(response_id, update_data)
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Response '{response_id}' not found.",
        )
    return updated


@router.delete(
    "/responses/{response_id}", 
    summary="Delete Response",
    description="Soft delete / reject response record."
)
def delete_response(
    response_id: str, 
    current_user: dict = Depends(get_current_admin)
):
    from app.database.response_repository import ResponseRepository
    success = ResponseRepository.delete_response(response_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Response '{response_id}' not found.",
        )
    return {"success": True, "message": f"Response '{response_id}' deleted."}
