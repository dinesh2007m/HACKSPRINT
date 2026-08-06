import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { ChartSkeleton } from '../ui/ChartSkeleton';
import { ChartErrorBoundary } from '../ui/ChartErrorBoundary';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

// Government Standard Neutral Color Palette (Strictly No Neon / No Glows)
const GOV_COLORS = {
  primary: '#1e3a8a',   // Deep Blue
  emerald: '#047857',   // Slate Emerald
  slate: '#475569',     // Cool Slate
  amber: '#b45309',     // Muted Amber
  teal: '#0d9488',      // Deep Teal
  indigo: '#4338ca',    // Slate Indigo
  rose: '#be123c',      // Muted Rose
};

const PIE_COLORS = ['#1e3a8a', '#047857', '#475569', '#0d9488', '#b45309', '#4338ca'];

export const AnalyticsChartsGrid = ({ chartsData, isLoading }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartSkeleton height="h-80" />
        <ChartSkeleton height="h-80" />
        <ChartSkeleton height="h-80" />
        <ChartSkeleton height="h-80" />
      </div>
    );
  }

  const {
    departmentComparison = [],
    responseTrends = [],
    languageDistribution = [],
    sentimentDistribution = [],
    surveyCompletion = [],
    surveyStatusByCategory = [],
    responseTimeBreakdown = [],
  } = chartsData || {};

  return (
    <div className="flex flex-col gap-6">
      {/* Top Row: Department Comparison (Bar Chart) & Response Trends (Line Chart) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Bar Chart: Department Comparison */}
        <ChartErrorBoundary>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold text-gov-slate-900">
                Departmental Response Comparison
              </CardTitle>
              <CardDescription className="text-xs text-gov-slate-500">
                Total citizen feedback responses collected by government department
              </CardDescription>
            </CardHeader>
            <CardContent className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentComparison} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="department" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '4px', fontSize: '12px' }} 
                  />
                  <Bar dataKey="totalResponses" name="Total Responses" fill={GOV_COLORS.primary} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </ChartErrorBoundary>

        {/* 2. Line Chart: Response Trends over Time */}
        <ChartErrorBoundary>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold text-gov-slate-900">
                7-Day Response Trends
              </CardTitle>
              <CardDescription className="text-xs text-gov-slate-500">
                Daily submission volume across key institutional services
              </CardDescription>
            </CardHeader>
            <CardContent className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={responseTrends} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '4px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Line type="monotone" dataKey="responses" name="Total Submissions" stroke={GOV_COLORS.primary} strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="health" name="Health Dept" stroke={GOV_COLORS.emerald} strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="urban" name="Urban Dev" stroke={GOV_COLORS.amber} strokeWidth={1.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </ChartErrorBoundary>
      </div>

      {/* Middle Row: Pie Charts - Language Distribution & Sentiment Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 3. Pie Chart: Language Distribution */}
        <ChartErrorBoundary>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold text-gov-slate-900">
                Multilingual Submissions Distribution
              </CardTitle>
              <CardDescription className="text-xs text-gov-slate-500">
                Share of survey responses completed by regional language
              </CardDescription>
            </CardHeader>
            <CardContent className="h-72 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={languageDistribution}
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    innerRadius={45}
                    dataKey="value"
                    nameKey="name"
                    paddingAngle={3}
                  >
                    {languageDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '4px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </ChartErrorBoundary>

        {/* 4. Pie Chart: Sentiment Distribution */}
        <ChartErrorBoundary>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold text-gov-slate-900">
                Sentiment Breakdown Distribution
              </CardTitle>
              <CardDescription className="text-xs text-gov-slate-500">
                Classification of citizen text feedback into sentiment categories
              </CardDescription>
            </CardHeader>
            <CardContent className="h-72 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sentimentDistribution}
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    dataKey="value"
                    nameKey="name"
                  >
                    {sentimentDistribution.map((entry, index) => (
                      <Cell key={`sentiment-cell-${index}`} fill={entry.color || PIE_COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '4px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </ChartErrorBoundary>
      </div>

      {/* Bottom Row: Area Chart (Completion Funnel) & Stacked Bar (Survey Status) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 5. Area Chart: Survey Completion Funnel */}
        <ChartErrorBoundary>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold text-gov-slate-900">
                Survey Completion Funnel
              </CardTitle>
              <CardDescription className="text-xs text-gov-slate-500">
                Retention and drop-off counts across wizard questionnaire stages
              </CardDescription>
            </CardHeader>
            <CardContent className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={surveyCompletion} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="stage" tick={{ fontSize: 10, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '4px', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="count" name="Citizens Reached" stroke={GOV_COLORS.teal} fill={GOV_COLORS.teal} fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </ChartErrorBoundary>

        {/* 6. Stacked Bar Chart: Survey Status by Category */}
        <ChartErrorBoundary>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold text-gov-slate-900">
                Survey Lifecycle Status by Category
              </CardTitle>
              <CardDescription className="text-xs text-gov-slate-500">
                Active, Closed, and Draft surveys categorized by administrative sector
              </CardDescription>
            </CardHeader>
            <CardContent className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={surveyStatusByCategory} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '4px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="active" name="Active" stackId="a" fill={GOV_COLORS.emerald} radius={[0, 0, 0, 0]} />
                  <Bar dataKey="closed" name="Closed" stackId="a" fill={GOV_COLORS.slate} radius={[0, 0, 0, 0]} />
                  <Bar dataKey="draft" name="Draft" stackId="a" fill={GOV_COLORS.amber} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </ChartErrorBoundary>
      </div>

      {/* Auxiliary Chart: Response Time Breakdown */}
      <ChartErrorBoundary>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-gov-slate-900">
              Citizen Completion Time Breakdown
            </CardTitle>
            <CardDescription className="text-xs text-gov-slate-500">
              Distribution of time required by citizens to complete surveys
            </CardDescription>
          </CardHeader>
          <CardContent className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={responseTimeBreakdown} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis dataKey="range" type="category" tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '4px', fontSize: '12px' }} />
                <Bar dataKey="count" name="Submissions" fill={GOV_COLORS.indigo} radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </ChartErrorBoundary>
    </div>
  );
};
