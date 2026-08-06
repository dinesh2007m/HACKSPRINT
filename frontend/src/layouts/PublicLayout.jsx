import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Container } from '../components/ui/Container';
import { Footer } from '../components/navigation/Footer';
import { Building2, ShieldCheck, Eye } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

export const PublicLayout = () => {
  const { highContrast, toggleHighContrast } = useTheme();

  return (
    <div className="min-h-screen flex flex-col bg-gov-slate-50 text-gov-slate-900">
      {/* Public Header Bar */}
      <header className="bg-gov-blue-900 text-white border-b border-gov-blue-950 shadow-card">
        {/* Top Governance Bar */}
        <div className="bg-gov-blue-950 text-gov-slate-300 text-[11px] px-4 py-1 flex items-center justify-between border-b border-gov-blue-900">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Public Governance Portal — Citizen Voice Feedback</span>
          </div>
          <button
            onClick={toggleHighContrast}
            className="hover:text-white flex items-center gap-1 cursor-pointer"
            title="Toggle Accessibility High Contrast Mode"
          >
            <Eye className="w-3 h-3" />
            <span>{highContrast ? 'Standard Contrast' : 'High Contrast'}</span>
          </button>
        </div>

        {/* Public Header */}
        <Container size="xl" className="h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-white text-gov-blue-900 flex items-center justify-center font-bold">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-white">
                Multilingual Public Survey Portal
              </span>
              <span className="text-[10px] text-gov-slate-300 tracking-wider uppercase">
                Voice & Text Multilingual Submission
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-xs font-medium text-gov-slate-200 hover:text-white underline underline-offset-4"
            >
              Official Sign In
            </Link>
          </div>
        </Container>
      </header>

      {/* Main Public Content */}
      <main className="flex-1 py-8">
        <Container size="lg">
          <Outlet />
        </Container>
      </main>

      <Footer />
    </div>
  );
};
