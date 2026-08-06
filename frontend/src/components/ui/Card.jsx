import React from 'react';
import { cn } from '../../lib/cn';

export const Card = ({ children, className, ...props }) => {
  return (
    <div
      className={cn(
        "bg-white border border-gov-slate-200 rounded-gov shadow-card transition-shadow text-gov-slate-900",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className, ...props }) => {
  return (
    <div
      className={cn("px-6 py-4 border-b border-gov-slate-100 flex flex-col gap-1", className)}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardTitle = ({ children, className, ...props }) => {
  return (
    <h3
      className={cn("text-base font-semibold text-gov-slate-900 tracking-tight", className)}
      {...props}
    >
      {children}
    </h3>
  );
};

export const CardDescription = ({ children, className, ...props }) => {
  return (
    <p
      className={cn("text-xs text-gov-slate-500 leading-normal", className)}
      {...props}
    >
      {children}
    </p>
  );
};

export const CardContent = ({ children, className, ...props }) => {
  return (
    <div className={cn("p-6 text-sm text-gov-slate-700", className)} {...props}>
      {children}
    </div>
  );
};

export const CardFooter = ({ children, className, ...props }) => {
  return (
    <div
      className={cn("px-6 py-3.5 bg-gov-slate-50 border-t border-gov-slate-100 rounded-b-gov flex items-center justify-between gap-3 text-xs text-gov-slate-600", className)}
      {...props}
    >
      {children}
    </div>
  );
};
