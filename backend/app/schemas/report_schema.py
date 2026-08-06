from pydantic import BaseModel, Field
from typing import Optional, List


class ReportGenerateRequest(BaseModel):
    survey_id: str = Field(..., example="SRV-849201")
    format: str = Field("PDF", example="PDF") # PDF, DOCX, CSV, Excel
    title: Optional[str] = Field(None, example="Public Health Infrastructure Summary")
    department: Optional[str] = Field(None, example="Department of Health & Family Welfare")


class ReportGenerateResponse(BaseModel):
    id: str = Field(..., example="RPT-1049")
    survey_id: str = Field(..., example="SRV-849201")
    title: str
    format: str
    size: str = Field(..., example="1.2 MB")
    generatedAt: str = Field(..., example="2026-08-05 18:30")
    status: str = Field("Completed", example="Completed")
    generatedBy: str = Field(..., example="System Admin")
    downloadUrl: str = Field(..., example="/reports/RPT-1049/download")


class ReportHistoryItem(BaseModel):
    id: str
    surveyId: str
    title: str
    format: str
    generatedAt: str
    size: str
    status: str
    generatedBy: str
