import logging
from typing import Dict, Any
from app.database.analytics_repository import AnalyticsRepository

logger = logging.getLogger("smart_survey.dashboard_service")


class DashboardService:
    """Service layer for real-time executive dashboard KPIs"""

    @staticmethod
    def get_dashboard_kpis(department_filter: str = "ALL") -> Dict[str, Any]:
        """Fetch high-level executive KPIs"""
        return AnalyticsRepository.get_kpi_summary(department_filter)
