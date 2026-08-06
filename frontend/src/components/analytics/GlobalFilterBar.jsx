import React from 'react';
import { Search, RotateCcw, Filter } from 'lucide-react';
import { Button } from '../ui/Button';

export const GlobalFilterBar = ({ filters, onFilterChange, onReset }) => {
  return (
    <div className="bg-white border border-gov-slate-200 rounded-gov p-4 flex flex-col gap-3 shadow-xs">
      <div className="flex items-center justify-between border-b border-gov-slate-100 pb-2">
        <div className="flex items-center gap-2 text-xs font-bold text-gov-slate-800 uppercase tracking-wider">
          <Filter className="w-4 h-4 text-gov-blue-800" />
          <span>Filters</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="text-xs text-gov-slate-600 hover:text-gov-slate-900"
          icon={RotateCcw}
        >
          Reset Filters
        </Button>
      </div>

      {/* Filter Dropdowns Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Search */}
        <div className="flex flex-col gap-1 lg:col-span-2">
          <label className="text-[11px] font-semibold text-gov-slate-700">Search Keywords</label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-gov-slate-400" />
            <input
              type="text"
              placeholder="Search survey title, department..."
              value={filters.search || ''}
              onChange={(e) => onFilterChange('search', e.target.value)}
              className="w-full bg-white text-xs pl-8 pr-3 py-1.5 rounded-gov border border-gov-slate-300 focus:outline-none focus:ring-1 focus:ring-gov-blue-600 text-gov-slate-900 placeholder:text-gov-slate-400"
            />
          </div>
        </div>

        {/* Department */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold text-gov-slate-700">Department</label>
          <select
            value={filters.department || 'all'}
            onChange={(e) => onFilterChange('department', e.target.value)}
            className="w-full bg-white text-xs px-2.5 py-1.5 rounded-gov border border-gov-slate-300 focus:outline-none focus:ring-1 focus:ring-gov-blue-600 text-gov-slate-900"
          >
            <option value="all">All Departments</option>
            <option value="Health Dept">Health Dept</option>
            <option value="Urban Dev">Urban Dev</option>
            <option value="Agriculture">Agriculture</option>
            <option value="Transport">Transport</option>
            <option value="Education">Education</option>
          </select>
        </div>

        {/* Survey */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold text-gov-slate-700">Survey Target</label>
          <select
            value={filters.surveyId || 'all'}
            onChange={(e) => onFilterChange('surveyId', e.target.value)}
            className="w-full bg-white text-xs px-2.5 py-1.5 rounded-gov border border-gov-slate-300 focus:outline-none focus:ring-1 focus:ring-gov-blue-600 text-gov-slate-900 truncate"
          >
            <option value="all">All Surveys</option>
            <option value="SRV-849201">SRV-849201 (Health)</option>
            <option value="SRV-310948">SRV-310948 (Urban Water)</option>
            <option value="SRV-554109">SRV-554109 (Agriculture)</option>
            <option value="SRV-901234">SRV-901234 (Transport)</option>
          </select>
        </div>

        {/* Date Range */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold text-gov-slate-700">Time Window</label>
          <select
            value={filters.dateRange || 'all'}
            onChange={(e) => onFilterChange('dateRange', e.target.value)}
            className="w-full bg-white text-xs px-2.5 py-1.5 rounded-gov border border-gov-slate-300 focus:outline-none focus:ring-1 focus:ring-gov-blue-600 text-gov-slate-900"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="ytd">Year to Date</option>
          </select>
        </div>

        {/* Status */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold text-gov-slate-700">Status</label>
          <select
            value={filters.status || 'all'}
            onChange={(e) => onFilterChange('status', e.target.value)}
            className="w-full bg-white text-xs px-2.5 py-1.5 rounded-gov border border-gov-slate-300 focus:outline-none focus:ring-1 focus:ring-gov-blue-600 text-gov-slate-900"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Closed">Closed</option>
            <option value="Draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Secondary Row for Language & Category */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1 border-t border-gov-slate-100">
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold text-gov-slate-700">Language Filter</label>
          <select
            value={filters.language || 'all'}
            onChange={(e) => onFilterChange('language', e.target.value)}
            className="w-full bg-white text-xs px-2.5 py-1.5 rounded-gov border border-gov-slate-300 focus:outline-none focus:ring-1 focus:ring-gov-blue-600 text-gov-slate-900"
          >
            <option value="all">All Languages</option>
            <option value="English">English</option>
            <option value="Tamil">Tamil</option>
            <option value="Hindi">Hindi</option>
            <option value="Telugu">Telugu</option>
            <option value="Bengali">Bengali</option>
            <option value="Malayalam">Malayalam</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold text-gov-slate-700">Category Scope</label>
          <select
            value={filters.category || 'all'}
            onChange={(e) => onFilterChange('category', e.target.value)}
            className="w-full bg-white text-xs px-2.5 py-1.5 rounded-gov border border-gov-slate-300 focus:outline-none focus:ring-1 focus:ring-gov-blue-600 text-gov-slate-900"
          >
            <option value="all">All Categories</option>
            <option value="Infrastructure">Infrastructure</option>
            <option value="Public Health">Public Health</option>
            <option value="Transportation">Transportation</option>
            <option value="Civic Services">Civic Services</option>
          </select>
        </div>
      </div>
    </div>
  );
};
