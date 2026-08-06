import logging
from fastapi import APIRouter, HTTPException, status
from app.schemas.response_schema import DraftCreate, DraftResponse
from app.services.draft_service import DraftService

logger = logging.getLogger("smart_survey.draft_routes")

router = APIRouter(tags=["Draft Submissions"])


@router.post(
    "/responses/draft", 
    response_model=DraftResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Save Draft Submission",
    description="Save transient survey responses as a draft to resume later."
)
@router.post(
    "/surveys/{survey_id}/draft",
    response_model=DraftResponse,
    status_code=status.HTTP_201_CREATED,
    include_in_schema=False
)
def save_draft(payload: DraftCreate, survey_id: str = None):
    data = payload.model_dump()
    if survey_id and not data.get("survey_id"):
        data["survey_id"] = survey_id
    created = DraftService.save_draft(data)
    return created


@router.get(
    "/responses/draft/{draft_id}", 
    response_model=DraftResponse,
    summary="Get Draft Submission",
    description="Retrieve saved draft survey answers by draft ID."
)
def get_draft(draft_id: str):
    draft = DraftService.get_draft(draft_id)
    if not draft:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Draft ID '{draft_id}' not found.",
        )
    return draft


@router.put(
    "/responses/draft/{draft_id}", 
    response_model=DraftResponse,
    summary="Update Draft Submission",
    description="Update existing draft response state."
)
def update_draft(draft_id: str, payload: dict):
    updated = DraftService.update_draft(draft_id, payload.get("draft_data", payload))
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Draft ID '{draft_id}' not found.",
        )
    return updated


@router.delete(
    "/responses/draft/{draft_id}", 
    summary="Delete Draft Submission",
    description="Delete saved draft response."
)
def delete_draft(draft_id: str):
    success = DraftService.delete_draft(draft_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Draft ID '{draft_id}' not found.",
        )
    return {"success": True, "message": f"Draft '{draft_id}' deleted."}
