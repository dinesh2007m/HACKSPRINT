import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { useLanguage } from '../../hooks/useLanguage';
import { Button } from '../ui/Button';
import { 
  Building2, 
  LogOut, 
  Menu, 
  X, 
  Eye, 
  Globe 
} from 'lucide-react';

export const Navbar = ({ onToggleSidebar }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { highContrast, toggleHighContrast } = useTheme();
  const { currentLanguage, setLanguage, supportedLanguages } = useLanguage();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-gov-blue-900 text-white sticky top-0 z-40 border-b border-gov-blue-950">
      {/* Top Utility Bar */}
      <div className="bg-gov-blue-950 text-gov-slate-300 text-xs px-4 py-1.5 flex items-center justify-between border-b border-gov-blue-900">
        <div className="flex items-center gap-2">
          <span className="font-medium text-white">Public Survey Platform</span>
        </div>

        <div className="flex items-center gap-4">
          {/* Language Selector */}
          <div className="flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-gov-slate-400" />
            <select
              value={currentLanguage}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-gov-blue-900 text-white text-[11px] px-1.5 py-0.5 rounded border border-gov-blue-700 focus:outline-none"
              aria-label="Select portal language"
            >
              {supportedLanguages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l?.native ?? ''} ({l?.name ?? ''})
                </option>
              ))}
            </select>
          </div>

          {/* High Contrast Toggle */}
          <button
            onClick={toggleHighContrast}
            className="hover:text-white flex items-center gap-1 cursor-pointer text-[11px]"
            title="Toggle Accessibility High Contrast Mode"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{highContrast ? 'Standard' : 'High Contrast'}</span>
          </button>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-1.5 rounded hover:bg-gov-blue-800 text-white"
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-white text-gov-blue-900 flex items-center justify-center font-bold">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-white">
                Smart Survey Platform
              </span>
              <span className="text-[10px] text-gov-slate-300">
                Public Feedback System
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation Controls */}
        <div className="hidden md:flex items-center gap-4">
          {isAuthenticated ? (
            <div className="flex items-center gap-3 pl-3 border-l border-gov-blue-800">
              <div className="flex flex-col text-right">
                <span className="text-xs font-semibold text-white">
                  {user?.name ?? 'Administrator'}
                </span>
                <span className="text-[10px] text-gov-slate-300">
                  {user?.role ?? 'Institution Admin'}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-gov-slate-200 hover:text-white hover:bg-gov-blue-800 h-8 px-2"
                aria-label="Log out"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Link to="/login">
              <Button variant="secondary" size="sm" className="bg-white text-gov-blue-900 hover:bg-gov-slate-100 font-semibold">
                Sign In
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 text-gov-slate-200 hover:text-white"
            aria-label="Open portal menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-gov-blue-950 border-t border-gov-blue-800 px-4 py-3 flex flex-col gap-3">
          {isAuthenticated ? (
            <>
              <div className="py-2 border-b border-gov-blue-800">
                <p className="text-xs font-semibold text-white">{user?.name ?? 'Administrator'}</p>
                <p className="text-[10px] text-gov-slate-400">{user?.role ?? 'Institution Admin'}</p>
              </div>
              <Button variant="danger" size="sm" onClick={handleLogout} className="w-full justify-start">
                <LogOut className="w-4 h-4 mr-2" /> Log Out
              </Button>
            </>
          ) : (
            <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="secondary" size="sm" className="w-full">
                Sign In
              </Button>
            </Link>
          )}
        </div>
      )}
    </header>
  );
};
