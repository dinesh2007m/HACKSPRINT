from pydantic import BaseModel, Field
from typing import Optional, List, Any
from app.schemas.question_schema import QuestionCreate, QuestionResponse


class SurveyCreate(BaseModel):
    title: str = Field(..., example="Public Health Infrastructure Survey 2026")
    description: Optional[str] = Field("", example="Evaluating Primary Health Centre accessibility")
    department: str = Field("Department of Health & Family Welfare", example="Department of Health")
    category: str = Field("Healthcare", example="Healthcare")
    baseLanguage: Optional[str] = Field("English", example="English")
    supportedLanguages: Optional[List[str]] = ["English"]
    closingDate: Optional[str] = Field(None, example="2026-12-31")
    estimated_duration_minutes: Optional[int] = 5
    questions: Optional[List[QuestionCreate]] = []


class SurveyUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    department: Optional[str] = None
    category: Optional[str] = None
    baseLanguage: Optional[str] = None
    supportedLanguages: Optional[List[str]] = None
    status: Optional[str] = None  # Draft, Published, Closed, Archived
    closingDate: Optional[str] = None
    estimated_duration_minutes: Optional[int] = None


class SurveyResponse(BaseModel):
    """
    Pydantic response model for survey objects returned to the frontend.

    The real Supabase surveys table uses snake_case columns. The _from_db_record()
    function in survey_repository.py normalizes them into these camelCase fields
    before the data reaches this schema.
    """
    id: str
    code: str
    title: str
    description: Optional[str] = ""
    department: str
    category: str
    baseLanguage: str = "English"
    supportedLanguages: List[str] = ["English"]
    status: str
    createdDate: Optional[str] = ""
    closingDate: Optional[str] = ""
    responsesCount: int = 0
    estimated_duration_minutes: Optional[int] = 5
    questions: Optional[List[QuestionResponse]] = []

    class Config:
        # Allow extra fields from DB normalization (base_language, supported_languages, etc.)
        extra = "ignore"


class SurveyListResponse(BaseModel):
    surveys: List[SurveyResponse]
    total_count: int
