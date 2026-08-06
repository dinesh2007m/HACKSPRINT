import React from 'react';
import { cn } from '../../lib/cn';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export const Toast = ({
  title,
  message,
  type = 'info', // 'success' | 'warning' | 'error' | 'info'
  onClose,
}) => {
  const icons = {
    success: CheckCircle2,
    warning: AlertTriangle,
    error: AlertCircle,
    info: Info,
  };

  const styles = {
    success: "bg-white border-emerald-500 text-gov-slate-900 border-l-4 shadow-modal",
    warning: "bg-white border-amber-500 text-gov-slate-900 border-l-4 shadow-modal",
    error: "bg-white border-red-500 text-gov-slate-900 border-l-4 shadow-modal",
    info: "bg-white border-blue-500 text-gov-slate-900 border-l-4 shadow-modal",
  };

  const iconColors = {
    success: "text-emerald-600",
    warning: "text-amber-600",
    error: "text-red-600",
    info: "text-blue-600",
  };

  const Icon = icons[type] || Info;

  return (
    <div
      role="alert"
      className={cn(
        "p-4 rounded-gov border border-gov-slate-200 flex items-start gap-3 w-full transition-all duration-200",
        styles[type]
      )}
    >
      <Icon className={cn("w-5 h-5 shrink-0 mt-0.5", iconColors[type])} />
      <div className="flex-1 flex flex-col gap-0.5">
        {title && <h4 className="text-xs font-bold text-gov-slate-900 uppercase tracking-wide">{title}</h4>}
        {message && <p className="text-xs text-gov-slate-700 leading-snug">{message}</p>}
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-gov-slate-400 hover:text-gov-slate-700 p-0.5 rounded transition-colors"
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
