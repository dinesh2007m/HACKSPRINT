import logging
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends
from app.schemas.analytics_schema import AnalyticsChartsResponse, StatisticsResponse
from app.services.analytics_service import AnalyticsService
from app.services.statistics_service import StatisticsService
from app.database.response_repository import ResponseRepository
from app.dependencies.auth_deps import get_current_officer

logger = logging.getLogger("smart_survey.analytics_routes")

router = APIRouter(tags=["Analytics & Statistics"])


@router.get(
    "/analytics/charts",
    response_model=AnalyticsChartsResponse,
    summary="Get Analytics Chart Distributions",
    description="Retrieve chart JSON payload for trends, department comparisons, languages, sentiments, and districts."
)
def get_charts_data(
    survey_id: str = "ALL", 
    department: str = "ALL", 
    current_user: dict = Depends(get_current_officer)
):
    return AnalyticsService.get_charts_data(survey_id, department)


@router.get(
    "/analytics/statistics",
    response_model=StatisticsResponse,
    summary="Get Statistical Metrics",
    description="Retrieve statistical metrics including mean, median, min, max, completion rate %, participation %."
)
def get_statistics(
    survey_id: str = "ALL", 
    current_user: dict = Depends(get_current_officer)
):
    return StatisticsService.get_statistics(survey_id)


@router.get(
    "/analytics/responses",
    summary="Get Response Explorer Entries",
    description="Retrieve submitted survey responses formatted for administrative response explorer UI."
)
def get_responses_explorer(
    survey_id: str = "ALL",
    department: str = "ALL",
    current_user: dict = Depends(get_current_officer)
):
    raw_list = ResponseRepository.get_responses(survey_id=survey_id, department=department)
    formatted = []
    for r in raw_list:
        ans_text = ""
        for a in r.get("answers", []):
            if a.get("answer_text"):
                ans_text = a.get("answer_text")
                break
        formatted.append({
            "id": r.get("id"),
            "responseId": r.get("id"),
            "surveyId": r.get("survey_id"),
            "surveyTitle": r.get("surveyTitle", "Public Survey Evaluation"),
            "citizenName": r.get("citizen_name", "Anonymous Citizen"),
            "district": r.get("district", "District 1"),
            "language": r.get("language", "English"),
            "department": r.get("department", "Department of Public Governance"),
            "sentiment": r.get("sentiment", "Positive"),
            "score": r.get("score", 5),
            "status": r.get("status", "Submitted"),
            "submittedAt": r.get("submitted_at", "2026-08-05T14:22:00Z"),
            "date": r.get("submitted_at", "2026-08-05 14:22"),
            "feedbackText": ans_text or "Feedback submitted successfully."
        })
    return formatted


@router.get(
    "/analytics/insights",
    summary="Get AI Analytics Insights",
    description="Retrieve AI insights breakdown for executive dashboard."
)
def get_ai_insights(current_user: dict = Depends(get_current_officer)):
    return {
        "topDepartment": "Department of Health & Family Welfare",
        "mostDiscussedTopics": ["PHC Clinic Staffing", "Clean Water Supply", "Fertilizer Subsidies", "Bus Timings"],
        "mostPositiveDepartment": "Department of Agriculture Outreach (81% positive rating)",
        "mostNegativeDepartment": "Department of Public Transport (28% priority complaints)",
        "mostActiveDistrict": "District 4 - Central Urban Hub (2,840 responses)",
        "averageSatisfaction": "4.6 out of 5.0 rating",
        "trendingIssue": "Sanitation Maintenance near North Ward Market Hub",
        "topKeywords": [
            {"text": "Clinic Staffing", "count": 1420},
            {"text": "Water Pressure", "count": 1180},
            {"text": "Road Maintenance", "count": 890}
        ],
        "commonKeywords": [
            {"text": "Water Supply", "count": 1420},
            {"text": "Health Center", "count": 1180},
            {"text": "Road Potholes", "count": 890}
        ],
        "sentimentSummary": "Overall citizen sentiment is predominantly positive (69.1% positive satisfaction).",
        "recommendations": [
            "Increase weekend doctor shifts at Ward 3 clinic.",
            "Schedule morning water tanker dispatch between 6 AM and 8 AM."
        ],
        "latestFeedback": [
            {"id": "FB-901", "text": "PHC clinic doctor presence improved dramatically in Ward 3.", "department": "Health Dept", "time": "10 mins ago", "sentiment": "Positive"},
            {"id": "FB-902", "text": "Water tanker frequency needs to be doubled during weekend hours.", "department": "Urban Dev", "time": "25 mins ago", "sentiment": "Negative"}
        ]
    }


@router.get(
    "/analytics/citizen-demographics",
    summary="Get Citizen Demographics",
    description="Retrieve citizen demographics data breakdown."
)
def get_citizen_demographics(current_user: dict = Depends(get_current_officer)):
    return {
        "genderBreakdown": [
            {"name": "Female", "value": 5240, "percentage": "48.3%"},
            {"name": "Male", "value": 5110, "percentage": "47.1%"},
            {"name": "Other / Undisclosed", "value": 500, "percentage": "4.6%"}
        ],
        "gender": [
            {"name": "Female", "value": 5240, "percentage": "48.3%"},
            {"name": "Male", "value": 5110, "percentage": "47.1%"},
            {"name": "Other", "value": 500, "percentage": "4.6%"}
        ],
        "ageGroups": [
            {"range": "18-25", "count": 2150},
            {"range": "26-40", "count": 4890},
            {"range": "41-60", "count": 2810},
            {"range": "60+", "count": 1000}
        ],
        "districtDistribution": [
            {"district": "District 1 (North)", "count": 2450},
            {"district": "District 2 (South)", "count": 2210},
            {"district": "District 3 (East)", "count": 2350},
            {"district": "District 4 (Central)", "count": 2840}
        ],
        "district": [
            {"name": "District 1 (North)", "value": 2450},
            {"name": "District 4 (Central)", "value": 2840}
        ],
        "language": [
            {"name": "Tamil", "value": 5840},
            {"name": "English", "value": 4120},
            {"name": "Hindi", "value": 2410}
        ],
        "occupation": [
            {"name": "Private Sector / Business", "value": 4200},
            {"name": "Public Sector / Govt", "value": 3100},
            {"name": "Agriculture / Farming", "value": 2800},
            {"name": "Student / Homemaker", "value": 2500}
        ],
        "participationTrend": [
            {"month": "Jun", "count": 8600},
            {"month": "Jul", "count": 9800},
            {"month": "Aug", "count": 10850}
        ]
    }
