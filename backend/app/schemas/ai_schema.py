from pydantic import BaseModel, Field
from typing import Optional, List, Any


class TranslationRequest(BaseModel):
    text: str = Field(..., example="Public Health Infrastructure & Primary Clinic Accessibility Survey 2026")
    target_language: str = Field("Tamil", example="Tamil")
    source_language: Optional[str] = Field("English", example="English")


class TranslationResponse(BaseModel):
    source_text: str
    translated_text: str
    target_language: str
    source_language: str
    cached: bool = False


class SentimentRequest(BaseModel):
    text: str = Field(..., example="Doctor availability at Ward 3 clinic has noticeably improved this month.")


class SentimentResponse(BaseModel):
    text: str
    sentiment: str = Field(..., example="positive") # positive, neutral, negative
    score: float = Field(..., example=0.88)
    keywords: List[str] = Field(default_factory=list, example=["doctor", "clinic", "improved"])
    status: str = "completed"


class TopicRequest(BaseModel):
    survey_id: Optional[str] = Field(None, example="SRV-849201")
    text_list: Optional[List[str]] = Field(default_factory=list)


class KeywordItem(BaseModel):
    text: str
    count: int


class TopicResponse(BaseModel):
    survey_id: Optional[str] = None
    most_discussed_topics: List[str] = Field(default_factory=list)
    common_keywords: List[KeywordItem] = Field(default_factory=list)
    trending_issues: List[str] = Field(default_factory=list)


class SummaryRequest(BaseModel):
    survey_id: Optional[str] = Field(None, example="SRV-849201")
    responses_sample: Optional[List[str]] = Field(default_factory=list)


class SummaryResponse(BaseModel):
    survey_id: Optional[str] = None
    summary_text: str
    key_takeaways: List[str] = Field(default_factory=list)
    total_analyzed: int = 0


class NarrativeRequest(BaseModel):
    survey_id: str = Field(..., example="SRV-849201")
    department: Optional[str] = Field(None, example="Department of Health & Family Welfare")


class NarrativeResponse(BaseModel):
    survey_id: str
    department_summary: str
    key_findings: List[str] = Field(default_factory=list)
    recommendations: List[str] = Field(default_factory=list)
    satisfaction_score_summary: str


class SpamRequest(BaseModel):
    text: str = Field(..., example="asdfasdfasdf 12345")


class SpamResponse(BaseModel):
    text: str
    is_spam: bool
    spam_score: float
    reasons: List[str] = Field(default_factory=list)


class AIJobResponse(BaseModel):
    job_id: str
    task_type: str
    status: str = Field(..., example="Completed") # Queued, Running, Completed, Failed
    result: Optional[Any] = None
    error: Optional[str] = None
    created_at: str
