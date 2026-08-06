import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas.survey_schema import SurveyCreate, SurveyUpdate, SurveyResponse
from app.services.survey_service import SurveyService
from app.services.publish_service import PublishService
from app.dependencies.auth_deps import get_current_user, get_current_officer, get_current_admin

logger = logging.getLogger("smart_survey.survey_routes")

router = APIRouter(prefix="/surveys", tags=["Surveys"])


@router.get(
    "", 
    response_model=List[SurveyResponse],
    summary="List All Surveys",
    description="Retrieve all surveys filtered by search query, status, category, or department."
)
def list_surveys(
    search: str = "", 
    status: str = "ALL", 
    category: str = "ALL", 
    department: str = "ALL"
):
    return SurveyService.get_surveys(search, status, category, department)


@router.get(
    "/code/{code}", 
    response_model=SurveyResponse,
    summary="Get Survey by Access Code",
    description="Public endpoint to retrieve published survey by 6-digit access code for citizens."
)
def get_survey_by_code(code: str):
    survey = SurveyService.get_by_code(code)
    if not survey:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Survey with access code '{code}' was not found.",
        )
    return survey


@router.get(
    "/{survey_id}", 
    response_model=SurveyResponse,
    summary="Get Survey Details",
    description="Retrieve full details for a survey including question list."
)
def get_survey_by_id(survey_id: str):
    survey = SurveyService.get_by_id(survey_id)
    if not survey:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Survey ID '{survey_id}' not found.",
        )
    return survey


@router.post(
    "", 
    response_model=SurveyResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create New Survey",
    description="Author a new survey in Draft status with questions and options."
)
def create_survey(
    payload: SurveyCreate, 
    current_user: dict = Depends(get_current_officer)
):
    user_id = current_user.get("id", "system")
    created = SurveyService.create_survey(payload.model_dump(), user_id=user_id)
    return created


@router.put(
    "/{survey_id}", 
    response_model=SurveyResponse,
    summary="Update Survey",
    description="Update survey metadata or status."
)
def update_survey(
    survey_id: str, 
    payload: SurveyUpdate, 
    current_user: dict = Depends(get_current_officer)
):
    user_id = current_user.get("id", "system")
    update_data = {k: v for k, v in payload.model_dump().items() if v is not None}
    
    updated = SurveyService.update_survey(survey_id, update_data, user_id=user_id)
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Survey '{survey_id}' not found.",
        )
    return updated


@router.delete(
    "/{survey_id}", 
    summary="Delete Survey",
    description="Soft delete / archive survey record."
)
def delete_survey(
    survey_id: str, 
    current_user: dict = Depends(get_current_admin)
):
    user_id = current_user.get("id", "system")
    success = SurveyService.delete_survey(survey_id, user_id=user_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Survey '{survey_id}' not found.",
        )
    return {"success": True, "message": f"Survey '{survey_id}' soft deleted successfully."}


@router.post(
    "/{survey_id}/publish", 
    response_model=SurveyResponse,
    summary="Publish Survey",
    description="Validate survey requirements and transition status from Draft to Published."
)
def publish_survey(
    survey_id: str, 
    current_user: dict = Depends(get_current_officer)
):
    user_id = current_user.get("id", "system")
    published, msg = PublishService.publish_survey(survey_id, user_id=user_id)
    if not published:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=msg,
        )
    return published


@router.post(
    "/{survey_id}/close", 
    response_model=SurveyResponse,
    summary="Close Survey",
    description="Close active survey to block further public responses."
)
def close_survey(
    survey_id: str, 
    current_user: dict = Depends(get_current_officer)
):
    user_id = current_user.get("id", "system")
    closed, msg = PublishService.close_survey(survey_id, user_id=user_id)
    if not closed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=msg,
        )
    return closed


@router.post(
    "/{survey_id}/archive", 
    response_model=SurveyResponse,
    summary="Archive Survey",
    description="Soft delete survey record."
)
def archive_survey(
    survey_id: str, 
    current_user: dict = Depends(get_current_admin)
):
    user_id = current_user.get("id", "system")
    archived, msg = PublishService.archive_survey(survey_id, user_id=user_id)
    if not archived:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=msg,
        )
    return archived


@router.post(
    "/{survey_id}/duplicate", 
    response_model=SurveyResponse,
    summary="Duplicate Survey",
    description="Deep copy survey metadata, questions, and options into a new Draft survey."
)
def duplicate_survey(
    survey_id: str, 
    current_user: dict = Depends(get_current_officer)
):
    user_id = current_user.get("id", "system")
    duplicated = SurveyService.duplicate_survey(survey_id, user_id=user_id)
    if not duplicated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Original survey '{survey_id}' not found.",
        )
    return duplicated
