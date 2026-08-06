import logging
from fastapi import APIRouter, Depends
from app.schemas.analytics_schema import DashboardKPIResponse
from app.services.dashboard_service import DashboardService
from app.dependencies.auth_deps import get_current_officer

logger = logging.getLogger("smart_survey.dashboard_routes")

router = APIRouter(prefix="/dashboard", tags=["Dashboard KPIs"])


@router.get(
    "/kpis",
    response_model=DashboardKPIResponse,
    summary="Get Executive Dashboard KPIs",
    description="Retrieve real-time executive dashboard KPIs (surveys, responses, ratings, completion rates)."
)
def get_dashboard_kpis(
    department: str = "ALL", 
    current_user: dict = Depends(get_current_officer)
):
    return DashboardService.get_dashboard_kpis(department)
