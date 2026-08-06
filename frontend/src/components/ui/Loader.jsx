import React from 'react';
import { cn } from '../../lib/cn';
import { Loader2 } from 'lucide-react';

export const Loader = ({ size = 'md', className, label = 'Loading system data...' }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-10 h-10',
  };

  return (
    <div role="status" className={cn("flex flex-col items-center justify-center gap-3 p-4", className)}>
      <Loader2 className={cn("animate-spin text-gov-blue-900", sizes[size])} />
      {label && <span className="text-xs text-gov-slate-600 font-medium">{label}</span>}
      <span className="sr-only">{label}</span>
    </div>
  );
};

export const Skeleton = ({ className, ...props }) => {
  return (
    <div
      className={cn("animate-pulse bg-gov-slate-200 rounded-gov", className)}
      {...props}
    />
  );
};
