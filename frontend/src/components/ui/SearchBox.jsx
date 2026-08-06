import React from 'react';
import { cn } from '../../lib/cn';
import { Search, X } from 'lucide-react';

export const SearchBox = ({
  value,
  onChange,
  onClear,
  placeholder = 'Search records...',
  className,
}) => {
  return (
    <div className={cn("relative flex items-center w-full max-w-xs", className)}>
      <Search className="w-4 h-4 absolute left-3 text-gov-slate-400 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full pl-9 pr-8 py-1.5 bg-white text-gov-slate-900 placeholder:text-gov-slate-400 text-xs border border-gov-slate-300 rounded-gov shadow-subtle focus:outline-none focus:ring-2 focus:ring-gov-blue-600 focus:border-gov-blue-600"
      />
      {value && onClear && (
        <button
          onClick={onClear}
          type="button"
          aria-label="Clear search input"
          className="absolute right-2.5 text-gov-slate-400 hover:text-gov-slate-700 p-0.5 rounded"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
