import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { 
  TrendingUp, 
  ThumbsUp, 
  ThumbsDown, 
  MapPin, 
  Smile, 
  AlertCircle, 
  Tag, 
  MessageSquare 
} from 'lucide-react';

export const AiInsightsPanel = ({ data, isLoading }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-32 bg-white border border-gov-slate-200 rounded-gov p-4 space-y-3">
            <div className="h-4 w-28 bg-gov-slate-200 rounded"></div>
            <div className="h-6 w-48 bg-gov-slate-300 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  const {
    mostDiscussedTopics = [],
    mostPositiveDepartment = '',
    mostNegativeDepartment = '',
    mostActiveDistrict = '',
    averageSatisfaction = '',
    trendingIssue = '',
    commonKeywords = [],
    latestFeedback = [],
  } = data || {};

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-bold text-gov-slate-900 uppercase tracking-wider flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-gov-blue-800" />
          <span>Sentiment & Topic Analysis</span>
        </h2>
        <p className="text-xs text-gov-slate-500">
          Aggregated metrics and topic summary from citizen survey responses
        </p>
      </div>

      {/* Grid of Key Analytical Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 1. Most Positive Department */}
        <Card className="border-l-4 border-l-emerald-600">
          <CardContent className="p-4 flex items-start gap-3">
            <div className="w-8 h-8 rounded bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <ThumbsUp className="w-4 h-4" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-gov-slate-500 uppercase tracking-wider">Top Rated Department</span>
              <span className="text-xs font-bold text-gov-slate-900">{mostPositiveDepartment}</span>
              <span className="text-[10px] text-emerald-700 font-medium">Highest overall citizen satisfaction rating</span>
            </div>
          </CardContent>
        </Card>

        {/* 2. Most Negative Department / Escalations */}
        <Card className="border-l-4 border-l-red-600">
          <CardContent className="p-4 flex items-start gap-3">
            <div className="w-8 h-8 rounded bg-red-50 text-red-700 flex items-center justify-center shrink-0">
              <ThumbsDown className="w-4 h-4" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-gov-slate-500 uppercase tracking-wider">Priority Resolution Dept</span>
              <span className="text-xs font-bold text-gov-slate-900">{mostNegativeDepartment}</span>
              <span className="text-[10px] text-red-700 font-medium">Requires operational attention</span>
            </div>
          </CardContent>
        </Card>

        {/* 3. Most Active District */}
        <Card className="border-l-4 border-l-gov-blue-600">
          <CardContent className="p-4 flex items-start gap-3">
            <div className="w-8 h-8 rounded bg-blue-50 text-gov-blue-700 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-gov-slate-500 uppercase tracking-wider">Most Active District</span>
              <span className="text-xs font-bold text-gov-slate-900">{mostActiveDistrict}</span>
              <span className="text-[10px] text-gov-slate-500">Highest volume of completed surveys</span>
            </div>
          </CardContent>
        </Card>

        {/* 4. Average Satisfaction */}
        <Card className="border-l-4 border-l-teal-600">
          <CardContent className="p-4 flex items-start gap-3">
            <div className="w-8 h-8 rounded bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
              <Smile className="w-4 h-4" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-gov-slate-500 uppercase tracking-wider">Average Satisfaction</span>
              <span className="text-xs font-bold text-gov-slate-900">{averageSatisfaction}</span>
              <span className="text-[10px] text-teal-700 font-medium">Based on 5-point rating scale</span>
            </div>
          </CardContent>
        </Card>

        {/* 5. Trending Issue */}
        <Card className="border-l-4 border-l-amber-600">
          <CardContent className="p-4 flex items-start gap-3">
            <div className="w-8 h-8 rounded bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-gov-slate-500 uppercase tracking-wider">Trending Public Concern</span>
              <span className="text-xs font-bold text-gov-slate-900">{trendingIssue}</span>
              <span className="text-[10px] text-amber-700 font-medium">Spike in mentions over last 72 hours</span>
            </div>
          </CardContent>
        </Card>

        {/* 6. Most Discussed Topics Summary */}
        <Card className="border-l-4 border-l-purple-600">
          <CardContent className="p-4 flex items-start gap-3">
            <div className="w-8 h-8 rounded bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
              <Tag className="w-4 h-4" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-gov-slate-500 uppercase tracking-wider">Key Topic Clusters</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {mostDiscussedTopics.map((topic, i) => (
                  <Badge key={i} variant="neutral" size="sm" className="text-[10px]">
                    {topic}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Keywords & Latest Feedback Detail Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Keywords Table */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-xs font-bold text-gov-slate-800 uppercase tracking-wider flex items-center gap-2">
              <Tag className="w-3.5 h-3.5 text-gov-blue-700" />
              <span>Common Keywords</span>
            </CardTitle>
            <CardDescription className="text-[11px] text-gov-slate-500">
              Frequency of key terms in citizen text feedback
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Keyword / Term</th>
                  <th className="text-right">Mentions</th>
                </tr>
              </thead>
              <tbody>
                {commonKeywords.map((kw, i) => (
                  <tr key={i}>
                    <td className="font-medium text-gov-slate-800 text-xs">{kw.text}</td>
                    <td className="text-right font-mono text-xs text-gov-slate-600">{kw.count.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Latest Citizen Feedback Log */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-xs font-bold text-gov-slate-800 uppercase tracking-wider flex items-center gap-2">
              <MessageSquare className="w-3.5 h-3.5 text-gov-blue-700" />
              <span>Recent Text Feedback Log</span>
            </CardTitle>
            <CardDescription className="text-[11px] text-gov-slate-500">
              Real-time feedback entries submitted across departments
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {latestFeedback.map((fb) => (
              <div key={fb.id} className="p-3 bg-gov-slate-50 border border-gov-slate-200 rounded-gov flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-gov-slate-700">{fb.id}</span>
                    <span className="text-gov-slate-400">·</span>
                    <span className="font-semibold text-gov-slate-800">{fb.department}</span>
                  </div>
                  <Badge variant={fb.sentiment === 'Positive' ? 'success' : 'danger'} size="sm">
                    {fb.sentiment}
                  </Badge>
                </div>
                <p className="text-xs text-gov-slate-700 italic">"{fb.text}"</p>
                <span className="text-[10px] text-gov-slate-400 font-mono text-right">{fb.time}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
