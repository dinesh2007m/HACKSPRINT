import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { reportService } from '../services/reportService';
import { surveyService } from '../services/surveyService';
import { 
  FileText, 
  FileSpreadsheet, 
  CheckCircle2, 
  Eye, 
  Clock, 
  Building2, 
  History 
} from 'lucide-react';

export const AdminReports = () => {
  const [selectedSurvey, setSelectedSurvey] = useState('ALL-SURVEYS');
  const [surveysList, setSurveysList] = useState([{ id: 'ALL-SURVEYS', title: 'Comprehensive All-Surveys Digest' }]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeFormat, setActiveFormat] = useState('');
  const [reportHistory, setReportHistory] = useState([]);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    loadHistory();
    loadSurveys();
  }, []);

  const loadSurveys = async () => {
    try {
      const data = await surveyService.getSurveys();
      if (Array.isArray(data) && data.length > 0) {
        setSurveysList([
          { id: 'ALL-SURVEYS', title: 'Comprehensive All-Surveys Digest' },
          ...data.map((s) => ({ id: s.id, title: s.title }))
        ]);
        setSelectedSurvey(data[0].id);
      }
    } catch (e) {
      setSurveysList([{ id: 'ALL-SURVEYS', title: 'Comprehensive All-Surveys Digest' }]);
      setSelectedSurvey('ALL-SURVEYS');
    }
  };

  const loadHistory = async () => {
    try {
      const history = await reportService.getReportHistory();
      setReportHistory(history || []);
    } catch (e) {
      setReportHistory([]);
    }
  };

  const handleExport = async (format) => {
    setIsGenerating(true);
    setActiveFormat(format);
    setStatusMessage(`Generating ${format.toUpperCase()} report package for ${selectedSurvey}...`);

    try {
      const result = await reportService.generateReport(selectedSurvey, format);
      setStatusMessage(result.message);
      await loadHistory();
    } catch (err) {
      setStatusMessage(`Failed to generate ${format.toUpperCase()} report: ${err.message || 'Server error'}`);
    } finally {
      setIsGenerating(false);
      setActiveFormat('');
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gov-slate-200">
        <div>
          <h1 className="text-xl font-bold text-gov-slate-900 tracking-tight">Reports</h1>
          <p className="text-xs text-gov-slate-500">Generate and export survey reports in PDF, DOCX, CSV, or Excel format</p>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-gov text-xs text-blue-900 flex items-center justify-between">
          <span className="font-semibold">{statusMessage}</span>
          <button onClick={() => setStatusMessage(null)} className="text-blue-700 underline font-semibold">Dismiss</button>
        </div>
      )}

      {/* Main Grid: Configuration & Export Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Configuration */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold text-gov-slate-900">
                Report Options
              </CardTitle>
              <CardDescription className="text-xs text-gov-slate-500">
                Select target survey and output format
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gov-slate-700">Target Survey</label>
                <select
                  value={selectedSurvey}
                  onChange={(e) => setSelectedSurvey(e.target.value)}
                  className="w-full bg-white text-gov-slate-900 text-xs px-3 py-2 rounded-gov border border-gov-slate-300 focus:outline-none focus:ring-1 focus:ring-gov-blue-600"
                >
                  {surveysList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s?.id} - {s?.title ?? ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Included Sections Checkbox Grid */}
              <div className="p-4 bg-gov-slate-50 border border-gov-slate-200 rounded-gov flex flex-col gap-3">
                <span className="text-xs font-bold text-gov-slate-800 uppercase tracking-wider">
                  Included Report Sections:
                </span>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-gov-slate-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Summary & Key Metrics</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Sentiment Breakdown & Classification</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Multilingual Distribution</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>District Inclusion & Demographics</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Topic Keyword Frequency Matrix</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Filtered Text Feedback Transcripts</span>
                  </li>
                </ul>
              </div>
            </CardContent>

            {/* Export Buttons for PDF, DOCX, CSV, Excel */}
            <CardFooter className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gov-slate-100">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={isGenerating && activeFormat === 'pdf'}
                  disabled={isGenerating}
                  onClick={() => handleExport('pdf')}
                  icon={FileText}
                >
                  Export PDF
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  isLoading={isGenerating && activeFormat === 'docx'}
                  disabled={isGenerating}
                  onClick={() => handleExport('docx')}
                  icon={FileText}
                >
                  Export DOCX
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  isLoading={isGenerating && activeFormat === 'csv'}
                  disabled={isGenerating}
                  onClick={() => handleExport('csv')}
                  icon={FileSpreadsheet}
                >
                  Export CSV
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  isLoading={isGenerating && activeFormat === 'excel'}
                  disabled={isGenerating}
                  onClick={() => handleExport('excel')}
                  icon={FileSpreadsheet}
                >
                  Export Excel
                </Button>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsPreviewOpen(true)}
                icon={Eye}
                className="text-xs text-gov-blue-800"
              >
                Preview Structure
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Right Col: Report Generation History */}
        <Card className="bg-white border-gov-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-gov-slate-100">
            <div>
              <CardTitle className="text-xs font-bold uppercase tracking-wider text-gov-slate-800 flex items-center gap-2">
                <History className="w-4 h-4 text-gov-blue-700" />
                <span>Export History</span>
              </CardTitle>
            </div>
            <Badge variant="neutral" size="sm font-mono">{reportHistory.length} Saved</Badge>
          </CardHeader>
          <CardContent className="p-0 overflow-y-auto max-h-[420px]">
            <div className="divide-y divide-gov-slate-100">
              {reportHistory.map((item) => (
                <div key={item.id} className="p-3.5 flex flex-col gap-1.5 hover:bg-gov-slate-50 transition-colors">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-gov-slate-800">{item.id}</span>
                    <Badge 
                      variant={item.format === 'PDF' ? 'primary' : item.format === 'DOCX' ? 'info' : 'success'} 
                      size="sm"
                    >
                      {item.format}
                    </Badge>
                  </div>
                  <span className="text-xs font-semibold text-gov-slate-900 leading-tight">
                    {item.title}
                  </span>
                  <div className="flex items-center justify-between text-[11px] text-gov-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-gov-slate-400" />
                      <span>{item.generatedAt}</span>
                    </span>
                    <span className="font-mono">{item.size}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Report Preview Modal */}
      {isPreviewOpen && (
        <Modal
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          title="Report Structure Preview"
        >
          <div className="flex flex-col gap-4 text-xs">
            <div className="p-3 bg-gov-slate-50 border border-gov-slate-200 rounded flex flex-col gap-1">
              <div className="flex items-center gap-2 font-bold text-gov-slate-900">
                <Building2 className="w-4 h-4 text-gov-blue-800" />
                <span>Survey Platform - Summary Report</span>
              </div>
              <span className="text-[11px] text-gov-slate-500">Target ID: {selectedSurvey} · Date: {new Date().toLocaleDateString()}</span>
            </div>

            <div className="space-y-3 text-gov-slate-800 leading-relaxed">
              <h4 className="font-bold text-gov-slate-900 border-b border-gov-slate-200 pb-1">1. Summary Overview</h4>
              <p>
                This report synthesizes citizen response metrics collected for target survey <strong>{selectedSurvey}</strong>. Completion rates maintained a steady 91.4% retention margin.
              </p>

              <h4 className="font-bold text-gov-slate-900 border-b border-gov-slate-200 pb-1">2. Sentiment & Topic Distribution</h4>
              <p>
                Feedback text classification indicates 68% positive satisfaction, 22% neutral operational comments, and 10% priority resolution issues regarding local infrastructure and clinic staffing.
              </p>

              <h4 className="font-bold text-gov-slate-900 border-b border-gov-slate-200 pb-1">3. Multilingual Distribution</h4>
              <p>
                Regional language submissions accounted for 55.3% of total responses (Tamil: 28.8%, Hindi: 15.2%, Telugu: 7.6%), confirming broad geographic accessibility.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-gov-slate-200">
              <Button variant="outline" size="sm" onClick={() => setIsPreviewOpen(false)}>
                Close Preview
              </Button>
              <Button variant="primary" size="sm" onClick={() => { setIsPreviewOpen(false); handleExport('pdf'); }}>
                Export PDF Now
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
