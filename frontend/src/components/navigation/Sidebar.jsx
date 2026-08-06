import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '../../lib/cn';
import { 
  LayoutDashboard, 
  ClipboardList, 
  FileBarChart, 
  Settings, 
  ShieldAlert, 
  Layers
} from 'lucide-react';

export const Sidebar = ({ isOpen, onClose }) => {
  const navItems = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Surveys Management', path: '/admin/surveys', icon: ClipboardList },
    { label: 'Analytics & Reports', path: '/admin/reports', icon: FileBarChart },
    { label: 'System Settings', path: '/admin/settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-20 bg-slate-900/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          "fixed top-14 left-0 bottom-0 z-30 w-64 bg-white border-r border-gov-slate-200 flex flex-col justify-between transition-transform duration-200 lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="p-4 flex flex-col gap-6 overflow-y-auto">
          {/* Navigation Section */}
          <div className="flex flex-col gap-1">
            <span className="px-3 text-[10px] font-bold tracking-wider text-gov-slate-400 uppercase">
              Navigation
            </span>

            <nav className="mt-2 flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-gov text-xs font-medium transition-colors border border-transparent",
                        isActive
                          ? "bg-gov-blue-50 text-gov-blue-900 font-semibold border-gov-blue-200"
                          : "text-gov-slate-700 hover:bg-gov-slate-100 hover:text-gov-slate-900"
                      )
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0 text-current" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Quick Info Box */}
          <div className="p-3 bg-gov-slate-50 border border-gov-slate-200 rounded-gov flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-gov-slate-800">
              <Layers className="w-3.5 h-3.5 text-gov-blue-700" />
              <span>Platform Overview</span>
            </div>
            <p className="text-[11px] text-gov-slate-500 leading-relaxed">
              Central portal for survey management, multilingual translation, and response analytics.
            </p>
          </div>
        </div>

        {/* Sidebar Footer Info */}
        <div className="p-4 border-t border-gov-slate-200 bg-gov-slate-50 text-[11px] text-gov-slate-500 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5 text-gov-slate-400" />
            <span>Survey Platform</span>
          </span>
          <span className="font-mono text-[10px]">v1.0</span>
        </div>
      </aside>
    </>
  );
};
