from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any


class DashboardKPIResponse(BaseModel):
    totalSurveys: int = Field(..., example=4)
    publishedSurveys: int = Field(..., example=2)
    closedSurveys: int = Field(..., example=1)
    draftSurveys: int = Field(..., example=1)
    responsesToday: int = Field(..., example=385)
    responsesThisWeek: int = Field(..., example=2410)
    responsesThisMonth: int = Field(..., example=9850)
    totalResponses: int = Field(..., example=14250)
    activeDepartments: int = Field(..., example=8)
    supportedLanguages: int = Field(..., example=8)
    completionPercentage: float = Field(..., example=94.2)
    averageRating: float = Field(..., example=4.6)
    avgResponseTimeMinutes: float = Field(..., example=4.2)
    citizenSatisfactionScore: float = Field(..., example=88.5)


class TrendItem(BaseModel):
    label: str
    count: int


class KeyValueCount(BaseModel):
    name: str
    value: int
    percentage: Optional[float] = None


class AnalyticsChartsResponse(BaseModel):
    dailyTrend: List[TrendItem] = Field(default_factory=list)
    weeklyTrend: List[TrendItem] = Field(default_factory=list)
    monthlyTrend: List[TrendItem] = Field(default_factory=list)
    departmentComparison: List[KeyValueCount] = Field(default_factory=list)
    languageDistribution: List[KeyValueCount] = Field(default_factory=list)
    sentimentDistribution: List[KeyValueCount] = Field(default_factory=list)
    districtDistribution: List[KeyValueCount] = Field(default_factory=list)


class StatisticsResponse(BaseModel):
    averageRating: float = Field(..., example=4.6)
    medianRating: float = Field(..., example=5.0)
    minRating: float = Field(..., example=1.0)
    maxRating: float = Field(..., example=5.0)
    completionRatePercentage: float = Field(..., example=94.2)
    participationRatePercentage: float = Field(..., example=82.4)
    dropOffRatePercentage: float = Field(..., example=5.8)
    totalSubmissions: int = Field(..., example=14250)
