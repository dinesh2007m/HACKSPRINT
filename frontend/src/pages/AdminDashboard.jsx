import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { GlobalFilterBar } from '../components/analytics/GlobalFilterBar';
import { ExecutiveKpiGrid } from '../components/analytics/ExecutiveKpiGrid';
import { AnalyticsChartsGrid } from '../components/analytics/AnalyticsChartsGrid';
import { AiInsightsPanel } from '../components/analytics/AiInsightsPanel';
import { CitizenInsightsPanel } from '../components/analytics/CitizenInsightsPanel';
import { ResponseExplorer } from '../components/analytics/ResponseExplorer';
import { 
  useExecutiveKpis, 
  useAnalyticsCharts, 
  useAiInsights, 
  useCitizenInsights, 
  useResponsesExplorer 
} from '../hooks/useAnalyticsData';
import { 
  FileBarChart, 
  Plus, 
  LayoutDashboard, 
  TrendingUp, 
  Users, 
  Database 
} from 'lucide-react';

const INITIAL_FILTERS = {
  search: '',
  department: 'all',
  surveyId: 'all',
  dateRange: 'all',
  status: 'all',
  language: 'all',
  category: 'all',
};

export const AdminDashboard = () => {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [activeTab, setActiveTab] = useState('overview');

  // React Query hooks with caching & filter reactivity
  const { data: kpiData, isLoading: isKpiLoading } = useExecutiveKpis(filters);
  const { data: chartsData, isLoading: isChartsLoading } = useAnalyticsCharts(filters);
  const { data: aiInsightsData, isLoading: isAiLoading } = useAiInsights();
  const { data: citizenData, isLoading: isCitizenLoading } = useCitizenInsights();
  const { data: responsesData, isLoading: isResponsesLoading } = useResponsesExplorer(filters);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  return (
    <div className="flex flex-col gap-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gov-slate-200">
        <div>
          <h1 className="text-xl font-bold text-gov-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-xs text-gov-slate-500">Overview of survey responses and feedback metrics</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/admin/reports">
            <Button variant="outline" size="sm" icon={FileBarChart}>
              Generate Report
            </Button>
          </Link>
          <Link to="/admin/surveys/new">
            <Button variant="primary" size="sm" icon={Plus}>
              Create Survey
            </Button>
          </Link>
        </div>
      </div>

      {/* Global Filter Bar */}
      <GlobalFilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {/* 11 KPI Cards */}
      <ExecutiveKpiGrid data={kpiData} isLoading={isKpiLoading} />

      {/* Tab Navigation for Sub-Analytics Views */}
      <div className="border-b border-gov-slate-200">
        <nav className="-mb-px flex gap-6 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'overview'
                ? 'border-gov-blue-800 text-gov-blue-900 font-bold'
                : 'border-transparent text-gov-slate-500 hover:text-gov-slate-800'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Overview & Visualizations</span>
          </button>

          <button
            onClick={() => setActiveTab('sentiment')}
            className={`pb-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'sentiment'
                ? 'border-gov-blue-800 text-gov-blue-900 font-bold'
                : 'border-transparent text-gov-slate-500 hover:text-gov-slate-800'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Sentiment & Key Topics</span>
          </button>

          <button
            onClick={() => setActiveTab('citizens')}
            className={`pb-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'citizens'
                ? 'border-gov-blue-800 text-gov-blue-900 font-bold'
                : 'border-transparent text-gov-slate-500 hover:text-gov-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Citizen Insights</span>
          </button>

          <button
            onClick={() => setActiveTab('responses')}
            className={`pb-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'responses'
                ? 'border-gov-blue-800 text-gov-blue-900 font-bold'
                : 'border-transparent text-gov-slate-500 hover:text-gov-slate-800'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Response Explorer</span>
          </button>
        </nav>
      </div>

      {/* Tab Panels */}
      {activeTab === 'overview' && (
        <AnalyticsChartsGrid chartsData={chartsData} isLoading={isChartsLoading} />
      )}

      {activeTab === 'sentiment' && (
        <AiInsightsPanel data={aiInsightsData} isLoading={isAiLoading} />
      )}

      {activeTab === 'citizens' && (
        <CitizenInsightsPanel data={citizenData} isLoading={isCitizenLoading} />
      )}

      {activeTab === 'responses' && (
        <ResponseExplorer responses={responsesData} isLoading={isResponsesLoading} />
      )}
    </div>
  );
};
