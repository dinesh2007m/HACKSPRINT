import sys
import os
from unittest.mock import patch

# Ensure backend root is in python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.services.dashboard_service import DashboardService
from app.services.analytics_service import AnalyticsService
from app.services.statistics_service import StatisticsService
from app.services.report_service import ReportService
from app.services.export_service import ExportService
from app.database.report_repository import ReportRepository
from app.database.survey_repository import SurveyRepository
from app.database.response_repository import ResponseRepository


def test_phase6_analytics_and_reporting_engine():
    print("====================================================")
    print("   RUNNING BACKEND PHASE 6 ANALYTICS & REPORTS TESTS ")
    print("====================================================")

    mock_surveys = [
        {"id": "SRV-849201", "status": "Published", "department": "Health"},
        {"id": "SRV-310948", "status": "Closed", "department": "Municipal"},
        {"id": "SRV-554109", "status": "Draft", "department": "Agriculture"},
        {"id": "SRV-901234", "status": "Published", "department": "Transport"}
    ]

    mock_responses = [
        {"id": "RSP-1", "survey_id": "SRV-849201", "language": "English", "district": "District 1", "department": "Health", "answers": [{"rating_value": 4.0}]},
        {"id": "RSP-2", "survey_id": "SRV-849201", "language": "Tamil", "district": "District 2", "department": "Health", "answers": [{"rating_value": 5.0}]}
    ]

    reports_store = []

    def mock_save_report(rdata):
        rid = rdata.get("id") or f"RPT-{os.urandom(2).hex().upper()}"
        rec = {
            "id": rid,
            "surveyId": rdata.get("survey_id") or rdata.get("surveyId", "SRV-849201"),
            "title": rdata.get("title", "Report"),
            "format": rdata.get("format", "PDF"),
            "generatedAt": "2026-08-06 12:00",
            "size": "1.2 MB",
            "status": "Completed"
        }
        reports_store.append(rec)
        return rec.copy()

    with patch.object(SurveyRepository, "get_surveys", return_value=mock_surveys), \
         patch.object(ResponseRepository, "get_responses", return_value=mock_responses), \
         patch.object(ReportRepository, "save_report_log", side_effect=mock_save_report), \
         patch.object(ReportRepository, "get_history", side_effect=lambda: list(reports_store)), \
         patch.object(SurveyRepository, "get_by_id", side_effect=lambda sid: mock_surveys[0] if sid == "SRV-849201" else None):

        # 1. Test Dashboard KPIs Calculation
        kpis = DashboardService.get_dashboard_kpis()
        assert kpis["totalSurveys"] >= 4, "Total surveys KPI mismatch"
        assert kpis["publishedSurveys"] >= 1, "Published surveys KPI mismatch"
        assert kpis["totalResponses"] >= 2, "Total responses KPI mismatch"
        print(f"[+] Executive Dashboard KPIs Engine: SUCCESS (Total Responses: {kpis['totalResponses']})")

        # 2. Test Dynamic Chart Data JSON Distributions
        charts = AnalyticsService.get_charts_data()
        assert len(charts["dailyTrend"]) >= 7, "Daily trend data points missing"
        assert len(charts["departmentComparison"]) >= 1, "Department comparison data missing"
        assert len(charts["languageDistribution"]) >= 1, "Language distribution data missing"
        assert len(charts["sentimentDistribution"]) >= 3, "Sentiment distribution data missing"
        print("[+] Dynamic Chart JSON Distributions: SUCCESS")

        # 3. Test Statistical Aggregations
        stats = StatisticsService.get_statistics()
        assert stats["averageRating"] > 0, "Average rating calculation failed"
        assert stats["medianRating"] > 0, "Median rating calculation failed"
        assert stats["completionRatePercentage"] > 0, "Completion rate percentage failed"
        print(f"[+] Statistical Aggregations Engine: SUCCESS (Avg Rating: {stats['averageRating']})")

        # 4. Test Report Generation Engine (PDF, DOCX, CSV, Excel)
        pdf_req = {"survey_id": "SRV-849201", "format": "PDF", "title": "Public Health Infrastructure Report"}
        generated_pdf = ReportService.generate_report(pdf_req)
        assert generated_pdf["id"].startswith("RPT-"), "Report ID missing RPT- prefix"
        assert generated_pdf["format"] == "PDF", "Report format mismatch"
        print(f"[+] PDF Report Generation: SUCCESS (Report ID: {generated_pdf['id']})")

        csv_req = {"survey_id": "SRV-310948", "format": "CSV", "title": "Urban Water Supply Export"}
        generated_csv = ReportService.generate_report(csv_req)
        assert generated_csv["format"] == "CSV", "CSV format mismatch"
        print(f"[+] CSV Report Generation: SUCCESS (Report ID: {generated_csv['id']})")

        # 5. Test Export Buffer Generation & Headers
        buf, mtype, ext, fname = ExportService.generate_export_buffer("SRV-849201", "PDF")
        assert buf.startswith(b"%PDF-1.4"), "PDF buffer header signature invalid"
        assert mtype == "application/pdf", "PDF media type invalid"
        print("[+] Document Export Buffer Engine (PDF Binary Stream): SUCCESS")

        buf_docx, mtype_docx, ext_docx, fname_docx = ExportService.generate_export_buffer("SRV-849201", "DOCX")
        assert b"EXECUTIVE" in buf_docx, "DOCX buffer content invalid"
        assert mtype_docx == "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "DOCX media type invalid"
        print("[+] Document Export Buffer Engine (DOCX Stream): SUCCESS")

        # 6. Test Report History Retrieval
        history = ReportService.get_history()
        assert len(history) >= 2, "Report history records missing"
        print(f"[+] Report History Tracking Repository: SUCCESS ({len(history)} report records logged)")

    print("\n====================================================")
    print(" ALL BACKEND PHASE 6 ANALYTICS & REPORTS TESTS PASSED ")
    print("====================================================\n")


if __name__ == "__main__":
    test_phase6_analytics_and_reporting_engine()

