from pydantic import BaseModel, Field, field_validator, model_validator
from typing import Optional, List, Any, Union, Dict


class OptionCreate(BaseModel):
    label: str = Field(..., example="Strongly Agree")
    value: Optional[str] = Field(None, example="agree")
    order: Optional[int] = 0


class OptionResponse(OptionCreate):
    id: Optional[str] = None


class QuestionCreate(BaseModel):
    title: str = Field(..., example="Rate the cleanliness of the Primary Health Centre")
    type: str = Field("text", example="rating")  # mcq, checkbox, dropdown, rating, yes_no, text, textarea
    description: Optional[str] = None
    required: bool = True
    placeholder: Optional[str] = None
    help_text: Optional[str] = None           # NOT in DB, but accepted from frontend
    min_value: Optional[float] = None
    max_value: Optional[float] = None
    character_limit: Optional[int] = None
    regex_pattern: Optional[str] = None
    default_value: Optional[Any] = None
    order: Optional[int] = 0
    options: Optional[List[OptionCreate]] = []
    conditional_visibility: Optional[dict] = None  # NOT in DB, accepted from frontend

    @field_validator("options", mode="before")
    @classmethod
    def normalize_options(cls, raw_options: Any) -> Any:
        """Accept plain string arrays like ['Option 1', 'Option 2'] as OptionCreate objects."""
        if not raw_options or not isinstance(raw_options, list):
            return []
        normalized = []
        for idx, item in enumerate(raw_options):
            if isinstance(item, str):
                normalized.append({"label": item, "value": item, "order": idx})
            elif isinstance(item, dict):
                normalized.append({
                    "label": item.get("label") or item.get("text") or str(item),
                    "value": item.get("value") or item.get("label") or str(item),
                    "order": item.get("order", idx),
                })
            else:
                normalized.append(item)
        return normalized


class QuestionUpdate(BaseModel):
    title: Optional[str] = None
    type: Optional[str] = None
    description: Optional[str] = None
    required: Optional[bool] = None
    placeholder: Optional[str] = None
    help_text: Optional[str] = None
    min_value: Optional[float] = None
    max_value: Optional[float] = None
    character_limit: Optional[int] = None
    regex_pattern: Optional[str] = None
    default_value: Optional[Any] = None
    order: Optional[int] = None
    options: Optional[List[OptionCreate]] = None
    conditional_visibility: Optional[dict] = None

    @field_validator("options", mode="before")
    @classmethod
    def normalize_options(cls, raw_options: Any) -> Any:
        if raw_options is None:
            return None
        return QuestionCreate.normalize_options(raw_options)


class QuestionResponse(BaseModel):
    """
    Pydantic response schema for questions.

    Real DB columns: id, survey_id, step_order, title, question_type,
    description, required, options, placeholder, created_at

    The question_repository._from_db_record() normalizes these into the
    'type' and 'order' aliases expected by this schema.
    """
    id: str
    survey_id: str
    title: str
    type: str = "text"              # alias for DB column question_type
    description: Optional[str] = None
    required: bool = True
    placeholder: Optional[str] = None
    help_text: Optional[str] = None
    order: Optional[int] = 0        # alias for DB column step_order
    options: Optional[List[Any]] = []
    conditional_visibility: Optional[dict] = None
    min_value: Optional[float] = None
    max_value: Optional[float] = None
    character_limit: Optional[int] = None
    regex_pattern: Optional[str] = None
    default_value: Optional[Any] = None

    class Config:
        extra = "ignore"  # ignore question_type, step_order from DB; aliases already mapped


class QuestionOrderUpdate(BaseModel):
    questions_order: List[dict] = Field(
        ...,
        example=[{"id": "Q-849201-1", "order": 1}, {"id": "Q-849201-2", "order": 2}]
    )
