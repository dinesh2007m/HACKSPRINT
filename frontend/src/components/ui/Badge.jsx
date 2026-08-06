import React from 'react';
import { cn } from '../../lib/cn';

export const Badge = ({
  children,
  variant = 'neutral', // 'success' | 'warning' | 'error' | 'info' | 'neutral'
  size = 'md',        // 'sm' | 'md'
  className,
  icon: Icon,
  ...props
}) => {
  const baseStyles = "inline-flex items-center font-medium rounded border select-none tracking-wide";

  const variants = {
    neutral: "bg-gov-slate-100 text-gov-slate-800 border-gov-slate-300",
    success: "bg-emerald-50 text-emerald-800 border-emerald-300",
    warning: "bg-amber-50 text-amber-900 border-amber-300",
    error: "bg-red-50 text-red-800 border-red-300",
    info: "bg-blue-50 text-blue-800 border-blue-300",
  };

  const sizes = {
    sm: "text-[10px] px-1.5 py-0.5 gap-1",
    md: "text-xs px-2 py-0.5 gap-1.5",
  };

  return (
    <span
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {Icon && <Icon className="w-3 h-3 shrink-0" />}
      <span>{children}</span>
    </span>
  );
};
