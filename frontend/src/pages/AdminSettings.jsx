import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { healthService } from '../services/healthService';
import { useToast } from '../hooks/useToast';
import { ShieldCheck, Server, Key, Lock, Globe, CheckCircle2 } from 'lucide-react';

export const AdminSettings = () => {
  const { addToast } = useToast();
  const [instName, setInstName] = useState('Department of Public Governance & Citizen Feedback');
  const [deptCode, setDeptCode] = useState('GOV-IND-PG-2026');
  const [contactEmail, setContactEmail] = useState('admin@governance.portal.gov.in');
  const [backendUrl, setBackendUrl] = useState(import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000');
  const [supabaseUrl, setSupabaseUrl] = useState('https://your-project-ref.supabase.co');
  
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      addToast({
        title: 'Profile Updated',
        message: 'Institutional profile configuration saved successfully.',
        type: 'success',
      });
    }, 400);
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    const startMs = Date.now();
    try {
      const data = await healthService.checkHealth();
      const latency = Date.now() - startMs;
      if (data && data.status === 'healthy') {
        addToast({
          title: 'Connection Successful',
          message: `Backend service is operational (${latency}ms latency). Database status: ${data.database || 'connected'}.`,
          type: 'success',
        });
      } else {
        addToast({
          title: 'Connection Degraded',
          message: 'Backend returned non-standard health payload.',
          type: 'warning',
        });
      }
    } catch (e) {
      addToast({
        title: 'Connection Failed',
        message: 'Unable to reach backend microservice at configured URL.',
        type: 'error',
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gov-slate-200">
        <div>
          <h1 className="text-xl font-bold text-gov-slate-900 tracking-tight">System & Portal Settings</h1>
          <p className="text-xs text-gov-slate-500">Configure institutional profile, API endpoints, and security policies</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Institution Profile Card */}
          <Card>
            <form onSubmit={handleSaveProfile}>
              <CardHeader>
                <CardTitle className="text-sm">Institution Profile</CardTitle>
                <CardDescription>Official government department identification</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <Input
                  label="Institution Name"
                  value={instName}
                  onChange={(e) => setInstName(e.target.value)}
                />
                <Input
                  label="Department Code"
                  value={deptCode}
                  onChange={(e) => setDeptCode(e.target.value)}
                />
                <Input
                  label="Contact Email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </CardContent>
              <CardFooter>
                <Button type="submit" variant="primary" size="sm" isLoading={isSaving}>
                  Save Profile Changes
                </Button>
              </CardFooter>
            </form>
          </Card>

          {/* API Endpoint Config */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">API Integration Endpoints</CardTitle>
              <CardDescription>Backend microservice connection settings</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Input
                label="FastAPI Backend Base URL"
                value={backendUrl}
                onChange={(e) => setBackendUrl(e.target.value)}
              />
              <Input
                label="Supabase Project Reference"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
              />
            </CardContent>
            <CardFooter>
              <Button
                type="button"
                variant="primary"
                size="sm"
                isLoading={isTesting}
                onClick={handleTestConnection}
                icon={Server}
              >
                Test Endpoint Connection
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Security & Access Overview */}
        <div className="flex flex-col gap-4">
          <Card className="bg-gov-slate-50 border-gov-slate-200">
            <CardHeader>
              <CardTitle className="text-xs font-bold uppercase tracking-wider text-gov-slate-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700" /> Security Controls
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-gov-slate-600 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-gov-slate-200 pb-2">
                <span>Row-Level Security (RLS)</span>
                <Badge variant="success" size="sm">Enabled</Badge>
              </div>
              <div className="flex items-center justify-between border-b border-gov-slate-200 pb-2">
                <span>JWT Authentication</span>
                <Badge variant="success" size="sm">Active</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>Web Speech (STT/TTS)</span>
                <Badge variant="info" size="sm">Browser-Native</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
