import React from 'react';
import { Container } from '../ui/Container';

export const Footer = () => {
  return (
    <footer className="bg-gov-slate-900 text-gov-slate-400 border-t border-gov-slate-800 text-xs py-8 mt-auto">
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-6 border-b border-gov-slate-800">
          <div className="flex flex-col gap-2">
            <h4 className="text-white font-semibold text-sm">Smart Survey Platform</h4>
            <p className="text-gov-slate-400 text-xs leading-relaxed">
              Multilingual Public Feedback & Analytics Portal. Author once, deliver anywhere.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <h5 className="text-gov-slate-200 font-semibold text-xs uppercase tracking-wider">Portals</h5>
            <ul className="flex flex-col gap-1.5 text-gov-slate-400">
              <li><a href="/" className="hover:text-white transition-colors">Citizen Survey Portal</a></li>
              <li><a href="/login" className="hover:text-white transition-colors">Admin Login</a></li>
              <li><a href="/admin/dashboard" className="hover:text-white transition-colors">Dashboard</a></li>
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <h5 className="text-gov-slate-200 font-semibold text-xs uppercase tracking-wider">Compliance & Standards</h5>
            <ul className="flex flex-col gap-1.5 text-gov-slate-400">
              <li><span>Accessibility Compliant</span></li>
              <li><span>Data Privacy & Security Standard</span></li>
              <li><span>Multilingual Text & Voice Support</span></li>
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <h5 className="text-gov-slate-200 font-semibold text-xs uppercase tracking-wider">System Status</h5>
            <p className="text-xs text-gov-slate-400">
              Public Survey & Feedback Analytics Active.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <p>© {new Date().getFullYear()} Smart Survey Platform. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="hover:text-white cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-white cursor-pointer">Terms of Service</span>
            <span>•</span>
            <span className="hover:text-white cursor-pointer">Accessibility Statement</span>
          </div>
        </div>
      </Container>
    </footer>
  );
};
