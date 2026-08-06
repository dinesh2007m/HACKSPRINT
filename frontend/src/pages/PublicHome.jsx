import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { surveyService } from '../services/surveyService';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { SearchBox } from '../components/ui/SearchBox';
import { Loader } from '../components/ui/Loader';
import { EmptyState } from '../components/ui/EmptyState';
import { Alert } from '../components/ui/Alert';
import { 
  Globe, 
  Mic, 
  ArrowRight, 
  FileText, 
  ShieldCheck, 
  CheckCircle2, 
  Volume2,
  Users
} from 'lucide-react';

export const PublicHome = () => {
  const [accessCode, setAccessCode] = useState('');
  const [selectedLang, setSelectedLang] = useState('en');
  const [searchQuery, setSearchQuery] = useState('');
  const [surveysList, setSurveysList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  const languages = [
    { code: 'en', name: 'English', native: 'English' },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
    { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
    { code: 'te', name: 'Telugu', native: 'తెలుగు' },
    { code: 'ml', name: 'Malayalam', native: 'മലയാളம்' },
    { code: 'kn', name: 'Kannada', native: 'கன்னட' },
    { code: 'mr', name: 'Marathi', native: 'मराठी' },
    { code: 'bn', name: 'Bengali', native: 'বাংলা' },
  ];

  useEffect(() => {
    setIsLoading(true);
    setErrorMsg('');
    surveyService.getSurveys({ status: 'Published' })
      .then((data) => {
        setSurveysList(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        setErrorMsg(err?.message || 'Failed to connect to backend server.');
        setSurveysList([]);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const filteredSurveys = surveysList.filter((s) => 
    (s.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.department || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.code || '').includes(searchQuery)
  );

  const handleAccessCodeSubmit = (e) => {
    e.preventDefault();
    if (accessCode.trim()) {
      navigate(`/survey?code=${accessCode.trim()}&lang=${selectedLang}`);
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-fadeIn">
      {/* Hero Welcome Banner */}
      <section className="bg-gradient-to-r from-gov-blue-900 to-gov-blue-950 text-white rounded-gov p-6 sm:p-8 shadow-card border border-gov-blue-950">
        <div className="max-w-3xl flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Badge variant="info" className="bg-gov-blue-800 text-blue-100 border-gov-blue-700">
              Public Survey Portal
            </Badge>
            <span className="text-xs text-gov-slate-300 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Active Surveys
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
            Multilingual Public Survey Portal
          </h1>

          <p className="text-sm text-gov-slate-200 leading-relaxed">
            Participate in public surveys in your preferred language using text or voice input. Your feedback helps improve public services.
          </p>

          {/* Language Selector Bar */}
          <div className="pt-2 flex flex-col gap-2">
            <span className="text-xs font-semibold text-gov-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-gov-blue-300" /> Select Preferred Language:
            </span>
            <div className="flex flex-wrap gap-2">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setSelectedLang(lang.code)}
                  className={`px-3 py-1.5 rounded-gov text-xs font-medium transition-colors border ${
                    selectedLang === lang.code
                      ? 'bg-white text-gov-blue-900 border-white font-bold shadow-subtle'
                      : 'bg-gov-blue-800/80 text-gov-slate-200 border-gov-blue-700 hover:bg-gov-blue-800 hover:text-white'
                  }`}
                >
                  <span>{lang?.native ?? ''}</span>
                  <span className="ml-1 opacity-75">({lang?.name ?? ''})</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Direct Access Code Form & Voice Feature */}
        <div className="flex flex-col gap-6">
          <Card className="border-t-4 border-t-gov-blue-900">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="w-4 h-4 text-gov-blue-900" />
                <span>Enter Survey Access Code</span>
              </CardTitle>
              <CardDescription>
                If you received a 6-digit access code, enter it below to begin.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAccessCodeSubmit} className="flex flex-col gap-4">
                <Input
                  label="6-Digit Access Code"
                  placeholder="e.g. 849201"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  maxLength={6}
                  required
                />
                <Button type="submit" variant="primary" size="md" className="w-full" icon={ArrowRight}>
                  Start Survey
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Voice Input Feature Highlight */}
          <Card className="bg-gov-slate-50 border-gov-slate-200">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2 text-gov-slate-900">
                <Mic className="w-4 h-4 text-gov-blue-800" />
                <span>Voice & Speech Features</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-xs text-gov-slate-600">
              <div className="flex items-start gap-2">
                <Volume2 className="w-4 h-4 text-gov-blue-700 shrink-0 mt-0.5" />
                <p>Listen to questions read aloud in your language.</p>
              </div>
              <div className="flex items-start gap-2">
                <Mic className="w-4 h-4 text-gov-blue-700 shrink-0 mt-0.5" />
                <p>Speak your answers naturally using voice input.</p>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p>Simple and accessible for all respondents.</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Public Active Surveys List */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-gov-slate-200">
            <div>
              <h2 className="text-base font-bold text-gov-slate-900">Active Surveys</h2>
              <p className="text-xs text-gov-slate-500">Select a survey below to participate</p>
            </div>
            <SearchBox
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
              placeholder="Search active surveys..."
            />
          </div>

          {errorMsg && (
            <Alert type="warning" title="Backend Connection Alert">
              {errorMsg}
            </Alert>
          )}

          {isLoading ? (
            <div className="p-8">
              <Loader label="Fetching active public surveys from backend..." />
            </div>
          ) : filteredSurveys.length === 0 ? (
            <EmptyState
              title="No Active Public Surveys"
              description="There are currently no active surveys available for public participation."
            />
          ) : (
            <div className="flex flex-col gap-4">
              {filteredSurveys.map((survey) => (
                <Card key={survey.id} className="hover:border-gov-blue-300 transition-colors">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-gov-slate-500 uppercase">{survey.id}</span>
                      <Badge variant="success" size="sm">Active</Badge>
                    </div>
                    <CardTitle className="text-sm text-gov-slate-900 mt-1">
                      {survey.title}
                    </CardTitle>
                    <CardDescription className="text-xs text-gov-slate-600 font-medium">
                      {survey.department}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="py-2 text-xs text-gov-slate-600 flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-gov-slate-700">Languages:</span>
                      {(survey.supportedLanguages || ['English']).map((l) => (
                        <Badge key={l} variant="neutral" size="sm">{l}</Badge>
                      ))}
                    </div>
                  </CardContent>
                  <CardFooter className="bg-gov-slate-50 justify-between">
                    <div className="flex items-center gap-3 text-xs text-gov-slate-500">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-gov-slate-400" />
                        {(survey.responsesCount || 0).toLocaleString()} Responses
                      </span>
                      <span>•</span>
                      <span>Closes: {survey.closingDate || '2026-12-31'}</span>
                    </div>
                    <Link to={`/survey?code=${survey.code}&lang=${selectedLang}`}>
                      <Button variant="outline" size="sm" icon={ArrowRight}>
                        Participate Now
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
