from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import Optional, List, Any, Union
from datetime import datetime


class AttachmentMetadata(BaseModel):
    filename: str = Field(..., example="clinic_photo.jpg")
    content_type: str = Field("image/jpeg", example="image/jpeg")
    size_bytes: int = Field(..., example=1048576)
    storage_path: Optional[str] = Field(None, example="survey-assets/attachments/clinic_photo.jpg")


class ResponseAnswer(BaseModel):
    question_id: str = Field(..., example="Q-849201-1")
    answer_text: Optional[str] = Field(None, example="Weekly visits to primary healthcare facility")
    selected_options: Optional[List[str]] = Field(default_factory=list, example=["Weekly"])
    rating_value: Optional[float] = Field(None, example=5.0)
    file_metadata: Optional[AttachmentMetadata] = None


class ResponseCreate(BaseModel):
    survey_id: str = Field(..., example="SRV-849201")
    language: str = Field("English", example="English")
    district: Optional[str] = Field("District 4 (Central)", example="District 4")
    citizen_name: Optional[str] = Field("Anonymous Citizen", example="A. Kumar")
    citizen_email: Optional[EmailStr] = Field(None, example="citizen@example.in")
    citizen_phone: Optional[str] = Field(None, example="+91-9876543210")
    answers: List[ResponseAnswer] = Field(..., description="List of answers for survey questions")


class ResponseSubmitBody(BaseModel):
    """Public citizen submit payload (survey_id comes from URL path)."""

    model_config = ConfigDict(extra="ignore")

    survey_id: Optional[str] = None
    language: Optional[str] = Field(None, example="English")
    language_used: Optional[str] = Field(None, example="en")
    district: Optional[str] = Field(None, example="District 4 (Central)")
    citizen_name: Optional[str] = Field(None, example="A. Kumar")
    citizen_email: Optional[EmailStr] = Field(None, example="citizen@example.in")
    citizen_phone: Optional[str] = Field(None, example="+91-9876543210")
    answers: Union[List[ResponseAnswer], dict[str, Any]] = Field(
        ...,
        description="Answers as a list of ResponseAnswer objects or a question_id -> value map",
    )


class ResponseUpdate(BaseModel):
    status: Optional[str] = Field(None, example="Submitted") # Draft, Submitted, Rejected
    feedback_text: Optional[str] = None
    reviewer_notes: Optional[str] = None


class ResponseDetailResponse(BaseModel):
    id: str
    reference_id: str
    survey_id: str
    language: str
    district: str
    citizen_name: str
    status: str
    submitted_at: str
    answers: List[ResponseAnswer]


class DraftCreate(BaseModel):
    survey_id: str = Field(..., example="SRV-849201")
    citizen_id: Optional[str] = Field("citizen-anon", example="citizen-101")
    draft_data: dict = Field(..., example={"current_step": 2, "answers": {"Q-849201-1": "Weekly"}})


class DraftResponse(BaseModel):
    id: str
    survey_id: str
    citizen_id: str
    draft_data: dict
    updated_at: str
