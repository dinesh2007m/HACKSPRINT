import React, { forwardRef } from 'react';
import { cn } from '../../lib/cn';
import { Loader2 } from 'lucide-react';

export const Button = forwardRef(({
  children,
  className,
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size = 'md',        // 'sm' | 'md' | 'lg'
  isLoading = false,
  disabled = false,
  type = 'button',
  icon: Icon,
  ...props
}, ref) => {
  const baseStyles = "inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gov-blue-600 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed border rounded-gov select-none cursor-pointer";

  const variants = {
    primary: "bg-gov-blue-900 text-white hover:bg-gov-blue-800 border-transparent shadow-subtle active:bg-gov-blue-950",
    secondary: "bg-gov-slate-100 text-gov-slate-800 hover:bg-gov-slate-200 border-gov-slate-300 shadow-subtle active:bg-gov-slate-300",
    outline: "bg-white text-gov-slate-800 hover:bg-gov-slate-50 border-gov-slate-300 active:bg-gov-slate-100",
    ghost: "bg-transparent text-gov-slate-700 hover:bg-gov-slate-100 hover:text-gov-slate-900 border-transparent",
    danger: "bg-gov-status-error text-white hover:bg-red-800 border-transparent shadow-subtle active:bg-red-900",
  };

  const sizes = {
    sm: "text-xs px-2.5 py-1.5 gap-1.5 h-8",
    md: "text-sm px-4 py-2 gap-2 h-10",
    lg: "text-base px-5 py-2.5 gap-2.5 h-12",
  };

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0 text-current" />
      ) : null}
      <span>{children}</span>
    </button>
  );
});

Button.displayName = 'Button';
