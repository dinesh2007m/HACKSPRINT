import React from 'react';
import { cn } from '../../lib/cn';

export const ChartSkeleton = ({ className, height = "h-64" }) => {
  return (
    <div
      role="status"
      aria-label="Loading analytics data..."
      className={cn(
        "w-full bg-white border border-gov-slate-200 rounded-gov p-5 flex flex-col justify-between animate-pulse",
        height,
        className
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="space-y-2">
          <div className="h-4 w-40 bg-gov-slate-200 rounded"></div>
          <div className="h-3 w-64 bg-gov-slate-100 rounded"></div>
        </div>
        <div className="h-6 w-20 bg-gov-slate-100 rounded"></div>
      </div>
      
      <div className="flex-1 flex items-end justify-between gap-3 pt-6 pb-2">
        <div className="w-full h-1/2 bg-gov-slate-100 rounded"></div>
        <div className="w-full h-3/4 bg-gov-slate-200 rounded"></div>
        <div className="w-full h-2/3 bg-gov-slate-100 rounded"></div>
        <div className="w-full h-full bg-gov-slate-200 rounded"></div>
        <div className="w-full h-4/5 bg-gov-slate-100 rounded"></div>
        <div className="w-full h-3/5 bg-gov-slate-200 rounded"></div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gov-slate-100 text-xs">
        <div className="h-3 w-16 bg-gov-slate-100 rounded"></div>
        <div className="h-3 w-16 bg-gov-slate-100 rounded"></div>
        <div className="h-3 w-16 bg-gov-slate-100 rounded"></div>
      </div>
    </div>
  );
};
