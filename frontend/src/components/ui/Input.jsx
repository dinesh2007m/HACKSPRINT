import React, { forwardRef, useId } from 'react';
import { cn } from '../../lib/cn';

export const Input = forwardRef(({
  label,
  error,
  helperText,
  className,
  containerClassName,
  id: customId,
  type = 'text',
  required = false,
  disabled = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  ...props
}, ref) => {
  const generatedId = useId();
  const inputId = customId || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <div className={cn("flex flex-col gap-1.5 w-full text-left", containerClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-semibold text-gov-slate-700 tracking-wide flex items-center gap-1"
        >
          {label}
          {required && <span className="text-gov-status-error" aria-hidden="true">*</span>}
        </label>
      )}

      <div className="relative flex items-center w-full">
        {LeftIcon && (
          <div className="absolute left-3 text-gov-slate-400 pointer-events-none flex items-center justify-center">
            <LeftIcon className="w-4 h-4" />
          </div>
        )}

        <input
          ref={ref}
          id={inputId}
          type={type}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={cn(
            "w-full bg-white text-gov-slate-900 placeholder:text-gov-slate-400 text-sm px-3 py-2 rounded-gov border border-gov-slate-300 transition-colors shadow-subtle",
            "focus:outline-none focus:ring-2 focus:ring-gov-blue-600 focus:border-gov-blue-600",
            "disabled:bg-gov-slate-100 disabled:text-gov-slate-500 disabled:cursor-not-allowed",
            error && "border-gov-status-error focus:ring-gov-status-error focus:border-gov-status-error bg-red-50/20",
            LeftIcon && "pl-9",
            RightIcon && "pr-9",
            className
          )}
          {...props}
        />

        {RightIcon && (
          <div className="absolute right-3 text-gov-slate-400 pointer-events-none flex items-center justify-center">
            <RightIcon className="w-4 h-4" />
          </div>
        )}
      </div>

      {error && (
        <p id={errorId} className="text-xs font-medium text-gov-status-error flex items-center gap-1">
          <span>{error}</span>
        </p>
      )}

      {!error && helperText && (
        <p id={helperId} className="text-xs text-gov-slate-500">
          {helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
