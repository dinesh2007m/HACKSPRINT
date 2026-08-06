import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { CheckCircle2, Home, FileText, ArrowRight } from 'lucide-react';

export const SubmissionSuccess = () => {
  const [searchParams] = useSearchParams();
  const refId = searchParams.get('ref') || `REF-2026-${Math.floor(100000 + Math.random() * 900000)}`;

  return (
    <div className="max-w-md mx-auto py-12 px-4 animate-fadeIn">
      <Card className="text-center border-t-4 border-t-emerald-600 shadow-modal">
        <CardHeader className="pb-2">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <CardTitle className="text-xl text-gov-slate-900">Survey Response Submitted</CardTitle>
          <CardDescription>
            Your feedback has been securely logged into the Public Governance Portal.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4 py-4">
          <div className="p-4 bg-gov-slate-50 border border-gov-slate-200 rounded-gov flex flex-col gap-1 text-xs">
            <span className="font-medium text-gov-slate-500 uppercase tracking-wider text-[10px]">
              Submission Reference Identification Number
            </span>
            <span className="font-mono text-base font-bold text-gov-blue-900">
              {refId}
            </span>
            <span className="text-[11px] text-gov-slate-400 mt-1">
              Timestamp: {new Date().toLocaleString()}
            </span>
          </div>

          <p className="text-xs text-gov-slate-600 leading-relaxed">
            Thank you for helping institutional policy makers improve public health, infrastructure, and governance services.
          </p>
        </CardContent>

        <CardFooter className="justify-center bg-gov-slate-50 gap-3">
          <Link to="/">
            <Button variant="primary" size="md" icon={Home}>
              Return to Public Portal
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
};
