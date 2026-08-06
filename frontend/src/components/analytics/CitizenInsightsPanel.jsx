import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { ChartSkeleton } from '../ui/ChartSkeleton';
import { ChartErrorBoundary } from '../ui/ChartErrorBoundary';
import { 
  Users, 
  MapPin, 
  TrendingUp, 
  BarChart2, 
  PieChart as PieIcon 
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
} from 'recharts';

const DEMO_COLORS = ['#1e3a8a', '#047857', '#475569', '#0d9488', '#b45309'];

export const CitizenInsightsPanel = ({ data, isLoading }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartSkeleton height="h-72" />
        <ChartSkeleton height="h-72" />
        <ChartSkeleton height="h-72" />
        <ChartSkeleton height="h-72" />
      </div>
    );
  }

  const {
    genderBreakdown = [],
    ageGroups = [],
    districtDistribution = [],
    participationTrend = [],
  } = data || {};

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-bold text-gov-slate-900 uppercase tracking-wider flex items-center gap-2">
          <Users className="w-4 h-4 text-gov-blue-800" />
          <span>Citizen Demographic & Inclusion Insights</span>
        </h2>
        <p className="text-xs text-gov-slate-500">
          Demographic participation patterns and district distribution metrics
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Gender Distribution */}
        <ChartErrorBoundary>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold text-gov-slate-900 flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-gov-blue-800" />
                <span>Gender Inclusion Breakdown</span>
              </CardTitle>
              <CardDescription className="text-xs text-gov-slate-500">
                Participation metrics reported across demographic groups
              </CardDescription>
            </CardHeader>
            <CardContent className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genderBreakdown}
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    innerRadius={35}
                    dataKey="value"
                    nameKey="name"
                  >
                    {genderBreakdown.map((entry, index) => (
                      <Cell key={`gender-${index}`} fill={DEMO_COLORS[index % DEMO_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '4px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </ChartErrorBoundary>

        {/* 2. Age Group Distribution */}
        <ChartErrorBoundary>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold text-gov-slate-900 flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-gov-blue-800" />
                <span>Age Demographic Representation</span>
              </CardTitle>
              <CardDescription className="text-xs text-gov-slate-500">
                Response volume categorized by age brackets
              </CardDescription>
            </CardHeader>
            <CardContent className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ageGroups} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '4px', fontSize: '12px' }} />
                  <Bar dataKey="count" name="Citizens" fill="#1e3a8a" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </ChartErrorBoundary>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 3. District Distribution */}
        <ChartErrorBoundary>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold text-gov-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gov-blue-800" />
                <span>Regional District Distribution</span>
              </CardTitle>
              <CardDescription className="text-xs text-gov-slate-500">
                Geographic distribution of survey submissions by administrative district
              </CardDescription>
            </CardHeader>
            <CardContent className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={districtDistribution} layout="vertical" margin={{ top: 5, right: 20, left: 30, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis dataKey="district" type="category" tick={{ fontSize: 10, fill: '#475569' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '4px', fontSize: '12px' }} />
                  <Bar dataKey="count" name="Submissions" fill="#047857" radius={[0, 3, 3, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </ChartErrorBoundary>

        {/* 4. Monthly Participation Trend */}
        <ChartErrorBoundary>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold text-gov-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-gov-blue-800" />
                <span>Monthly Citizen Engagement Growth</span>
              </CardTitle>
              <CardDescription className="text-xs text-gov-slate-500">
                Total monthly platform responses across all institutional portals
              </CardDescription>
            </CardHeader>
            <CardContent className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={participationTrend} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '4px', fontSize: '12px' }} />
                  <Line type="monotone" dataKey="count" name="Total Submissions" stroke="#0d9488" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </ChartErrorBoundary>
      </div>
    </div>
  );
};
