import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { 
  ClipboardList, 
  CheckCircle2, 
  XCircle, 
  MessageSquare, 
  CalendarDays, 
  CalendarRange, 
  Globe, 
  Building2, 
  Percent, 
  Clock, 
  Smile
} from 'lucide-react';

export const ExecutiveKpiGrid = ({ data, isLoading }) => {
  const kpiItems = [
    { label: 'Total Surveys', value: data?.totalSurveys ?? 42, subtitle: 'All-time created', icon: ClipboardList, color: 'text-blue-700', bg: 'bg-blue-50' },
    { label: 'Active Surveys', value: data?.activeSurveys ?? 12, subtitle: 'Live collecting', icon: CheckCircle2, color: 'text-emerald-700', bg: 'bg-emerald-50' },
    { label: 'Closed Surveys', value: data?.closedSurveys ?? 30, subtitle: 'Archived & analyzed', icon: XCircle, color: 'text-gov-slate-700', bg: 'bg-gov-slate-100' },
    { label: 'Responses Today', value: (data?.responsesToday ?? 385).toLocaleString(), subtitle: '+18% vs yesterday', icon: MessageSquare, color: 'text-indigo-700', bg: 'bg-indigo-50' },
    { label: 'Responses This Week', value: (data?.responsesThisWeek ?? 2410).toLocaleString(), subtitle: '7-day rolling total', icon: CalendarDays, color: 'text-sky-700', bg: 'bg-sky-50' },
    { label: 'Responses This Month', value: (data?.responsesThisMonth ?? 10850).toLocaleString(), subtitle: 'Monthly milestone', icon: CalendarRange, color: 'text-purple-700', bg: 'bg-purple-50' },
    { label: 'Languages Used', value: data?.languagesUsed ?? 6, subtitle: 'Regional translations', icon: Globe, color: 'text-teal-700', bg: 'bg-teal-50' },
    { label: 'Departments', value: data?.departmentsCount ?? 8, subtitle: 'Institutional bodies', icon: Building2, color: 'text-amber-700', bg: 'bg-amber-50' },
    { label: 'Completion %', value: `${data?.completionRate ?? 91.4}%`, subtitle: 'Target: >85%', icon: Percent, color: 'text-emerald-800', bg: 'bg-emerald-50' },
    { label: 'Avg Response Time', value: `${data?.avgResponseTimeMinutes ?? 3.2} mins`, subtitle: 'Citizen submission speed', icon: Clock, color: 'text-cyan-700', bg: 'bg-cyan-50' },
    { label: 'Citizen Satisfaction', value: `${data?.citizenSatisfactionScore ?? 4.6} / 5.0`, subtitle: 'Aggregated rating', icon: Smile, color: 'text-emerald-700', bg: 'bg-emerald-50' },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {Array.from({ length: 11 }).map((_, idx) => (
          <div key={idx} className="h-24 bg-white border border-gov-slate-200 rounded-gov p-4 animate-pulse flex flex-col justify-between">
            <div className="h-3 w-20 bg-gov-slate-200 rounded"></div>
            <div className="h-6 w-12 bg-gov-slate-300 rounded"></div>
            <div className="h-2 w-16 bg-gov-slate-100 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3.5">
      {kpiItems.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label} className="hover:border-gov-slate-300 transition-colors shadow-xs">
            <CardContent className="p-4 flex flex-col justify-between h-full gap-2">
              <div className="flex items-start justify-between">
                <span className="text-[11px] font-semibold text-gov-slate-600 leading-tight">
                  {item.label}
                </span>
                <div className={`w-7 h-7 rounded ${item.bg} ${item.color} flex items-center justify-center shrink-0 ml-1`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold text-gov-slate-900 tracking-tight">
                  {item.value}
                </span>
                <span className="text-[10px] text-gov-slate-500 font-medium">
                  {item.subtitle}
                </span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
