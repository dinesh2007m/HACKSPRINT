import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ShieldCheck, Info } from 'lucide-react';

export const PlaceholderPage = ({ title = 'Module Information', description = 'Institutional digital portal module details' }) => {
  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gov-slate-200">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-gov-slate-900 tracking-tight">{title}</h1>
            <Badge variant="info" size="sm">System Module</Badge>
          </div>
          <p className="text-xs text-gov-slate-500">{description}</p>
        </div>

        <div className="flex items-center gap-2 text-xs text-gov-slate-500 bg-white px-3 py-1.5 border border-gov-slate-200 rounded-gov shadow-subtle">
          <ShieldCheck className="w-4 h-4 text-gov-blue-700" />
          <span>Institutional Portal Active</span>
        </div>
      </div>

      {/* Card Content */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Info className="w-4 h-4 text-gov-blue-700" />
            <span>Digital Governance Module Overview</span>
          </CardTitle>
          <CardDescription>
            This official governance portal component is active and connected to system routing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-gov-slate-50 border border-gov-slate-200 rounded-gov text-xs text-gov-slate-600 flex flex-col gap-2">
            <p className="font-semibold text-gov-slate-800">Module Status & Integration:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Registered and authenticated under institutional security standards.</li>
              <li>Connected to centralized state data analytics microservices.</li>
              <li>Accessible via standard government navigation menus.</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
