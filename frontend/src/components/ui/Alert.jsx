import React from 'react';
import { cn } from '../../lib/cn';
import { CheckCircle2, AlertTriangle, AlertCircle, Info } from 'lucide-react';

export const Alert = ({
  title,
  children,
  type = 'info', // 'success' | 'warning' | 'error' | 'info'
  className,
  ...props
}) => {
  const icons = {
    success: CheckCircle2,
    warning: AlertTriangle,
    error: AlertCircle,
    info: Info,
  };

  const variants = {
    success: "bg-emerald-50 border-emerald-300 text-emerald-900",
    warning: "bg-amber-50 border-amber-300 text-amber-900",
    error: "bg-red-50 border-red-300 text-red-900",
    info: "bg-blue-50 border-blue-300 text-blue-900",
  };

  const iconColors = {
    success: "text-emerald-700",
    warning: "text-amber-700",
    error: "text-red-700",
    info: "text-blue-700",
  };

  const Icon = icons[type];

  return (
    <div
      role="alert"
      className={cn(
        "p-4 rounded-gov border flex items-start gap-3 text-xs leading-relaxed",
        variants[type],
        className
      )}
      {...props}
    >
      <Icon className={cn("w-4 h-4 shrink-0 mt-0.5", iconColors[type])} />
      <div className="flex flex-col gap-1">
        {title && <span className="font-semibold text-sm">{title}</span>}
        <div>{children}</div>
      </div>
    </div>
  );
};
