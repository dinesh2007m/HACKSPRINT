import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Response, Body
from app.schemas.report_schema import ReportGenerateRequest, ReportGenerateResponse, ReportHistoryItem
from app.services.report_service import ReportService
from app.services.export_service import ExportService
from app.dependencies.auth_deps import get_current_officer

logger = logging.getLogger("smart_survey.report_routes")

router = APIRouter(tags=["Report Generation & Exports"])


@router.post(
    "/reports/generate",
    response_model=ReportGenerateResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Generate Survey Export Report",
    description="Generate a PDF, DOCX, CSV, or Excel survey report and record in database history."
)
def generate_report(
    payload: ReportGenerateRequest, 
    current_user: dict = Depends(get_current_officer)
):
    created_log = ReportService.generate_report(payload.model_dump(), current_user.get("full_name", "Officer Admin"))
    return created_log


@router.post(
    "/surveys/{survey_id}/report",
    summary="Generate Survey Report File Stream",
    description="Generate and return downloadable binary file stream (PDF, DOCX, CSV, Excel) for specified survey."
)
def generate_survey_report(
    survey_id: str, 
    payload: Optional[dict] = Body(default=None), 
    current_user: dict = Depends(get_current_officer)
):
    req_data = payload or {}
    fmt = (req_data.get("format") or "PDF").upper()
    title = req_data.get("title") or f"Executive Survey Report ({survey_id})"

    # Log report generation in history
    ReportService.generate_report({
        "survey_id": survey_id,
        "format": fmt,
        "title": title
    }, current_user.get("full_name", "Officer Admin"))

    # Generate document buffer
    buffer_bytes, media_type, ext, filename = ExportService.generate_export_buffer(survey_id, fmt, title)
    return Response(
        content=buffer_bytes,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )


@router.get(
    "/reports/history",
    response_model=List[ReportHistoryItem],
    summary="Get Report Generation History",
    description="Retrieve history log of generated survey reports."
)
def get_report_history(current_user: dict = Depends(get_current_officer)):
    return ReportService.get_history()


@router.get(
    "/reports/{report_id}",
    summary="Get Report Metadata",
    description="Fetch metadata for a generated report by ID."
)
def get_report_by_id(report_id: str, current_user: dict = Depends(get_current_officer)):
    rpt = ReportService.get_report_by_id(report_id)
    if not rpt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Report ID '{report_id}' not found.",
        )
    return rpt


@router.get(
    "/reports/{report_id}/download",
    summary="Download Report Binary Document",
    description="Stream binary content buffer for PDF, DOCX, CSV, or Excel report files."
)
def download_report(report_id: str, current_user: dict = Depends(get_current_officer)):
    rpt = ReportService.get_report_by_id(report_id)
    survey_id = rpt.get("surveyId", "SRV-849201") if rpt else "SRV-849201"
    fmt = rpt.get("format", "PDF") if rpt else "PDF"
    title = rpt.get("title", "Executive Survey Report") if rpt else "Executive Survey Report"

    buffer_bytes, media_type, ext, filename = ExportService.generate_export_buffer(survey_id, fmt, title)
    return Response(
        content=buffer_bytes,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )
