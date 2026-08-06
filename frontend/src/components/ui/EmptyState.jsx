import React from 'react';
import { cn } from '../../lib/cn';
import { FolderOpen } from 'lucide-react';

export const EmptyState = ({
  icon: Icon = FolderOpen,
  title = 'No Data Available',
  description = 'There are no records matching your current filter criteria.',
  action,
  className,
}) => {
  return (
    <div className={cn("flex flex-col items-center justify-center p-8 text-center bg-white border border-gov-slate-200 rounded-gov my-4", className)}>
      <div className="w-12 h-12 rounded-full bg-gov-slate-100 flex items-center justify-center text-gov-slate-500 mb-3">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-sm font-semibold text-gov-slate-800">{title}</h3>
      <p className="text-xs text-gov-slate-500 max-w-sm mt-1 mb-4">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
};
