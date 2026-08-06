import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { surveyService } from '../services/surveyService';
import { useToast } from '../hooks/useToast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { SearchBox } from '../components/ui/SearchBox';
import { Pagination } from '../components/ui/Pagination';
import { Modal } from '../components/ui/Modal';
import { Loader } from '../components/ui/Loader';
import { EmptyState } from '../components/ui/EmptyState';
import { 
  Plus, 
  Globe, 
  FileEdit, 
  Trash2, 
  Copy, 
  CheckCircle2, 
  XCircle, 
  Archive, 
  Eye, 
  Share2, 
  Filter,
  ExternalLink 
} from 'lucide-react';

export const AdminSurveys = () => {
  const [surveys, setSurveys] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [deleteModalTarget, setDeleteModalTarget] = useState(null);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const loadSurveys = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await surveyService.getSurveys({
        search,
        status: statusFilter,
        department: deptFilter,
      });
      setSurveys(data);
    } catch (err) {
      addToast({ title: 'Error', message: 'Failed to fetch surveys repository.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter, deptFilter, addToast]);

  useEffect(() => {
    loadSurveys();
  }, [loadSurveys]);

  // Actions
  const handleDuplicate = async (id) => {
    try {
      const copy = await surveyService.duplicateSurvey(id);
      addToast({ title: 'Survey Duplicated', message: `Created draft copy ${copy.id}`, type: 'success' });
      loadSurveys();
    } catch (err) {
      addToast({ title: 'Error', message: err.message, type: 'error' });
    }
  };

  const handlePublish = async (id) => {
    try {
      await surveyService.publishSurvey(id);
      addToast({ title: 'Survey Published', message: 'Survey is now live for public participation.', type: 'success' });
      loadSurveys();
    } catch (err) {
      addToast({ title: 'Error', message: err.message, type: 'error' });
    }
  };

  const handleClose = async (id) => {
    try {
      await surveyService.closeSurvey(id);
      addToast({ title: 'Survey Closed', message: 'Survey has been closed to new submissions.', type: 'info' });
      loadSurveys();
    } catch (err) {
      addToast({ title: 'Error', message: err.message, type: 'error' });
    }
  };

  const handleArchive = async (id) => {
    try {
      await surveyService.archiveSurvey(id);
      addToast({ title: 'Survey Archived', message: 'Survey moved to historical archives.', type: 'info' });
      loadSurveys();
    } catch (err) {
      const isForbidden = err?.status === 403 || (err?.message && err.message.includes('Access denied'));
      addToast({
        title: isForbidden ? 'Permission Denied' : 'Archive Failed',
        message: isForbidden ? 'Archiving surveys requires Administrator privileges.' : (err.message || 'Operation failed.'),
        type: 'error',
      });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModalTarget) return;
    try {
      await surveyService.deleteSurvey(deleteModalTarget.id);
      addToast({ title: 'Survey Deleted', message: `Survey ${deleteModalTarget.id} removed.`, type: 'info' });
      setDeleteModalTarget(null);
      loadSurveys();
    } catch (err) {
      const isForbidden = err?.status === 403 || (err?.message && err.message.includes('Access denied'));
      addToast({
        title: isForbidden ? 'Permission Denied' : 'Delete Failed',
        message: isForbidden ? 'Deleting surveys requires Administrator privileges.' : (err.message || 'Operation failed.'),
        type: 'error',
      });
    }
  };

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(surveys.length / pageSize));
  const paginatedSurveys = surveys.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const getStatusBadge = (status) => {
    switch (status.toUpperCase()) {
      case 'PUBLISHED': return <Badge variant="success" size="sm">Published</Badge>;
      case 'DRAFT': return <Badge variant="warning" size="sm">Draft</Badge>;
      case 'CLOSED': return <Badge variant="error" size="sm">Closed</Badge>;
      case 'ARCHIVED': return <Badge variant="neutral" size="sm">Archived</Badge>;
      default: return <Badge variant="neutral" size="sm">{status}</Badge>;
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      {/* Top Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gov-slate-200">
        <div>
          <h1 className="text-xl font-bold text-gov-slate-900 tracking-tight">Survey Management Repository</h1>
          <p className="text-xs text-gov-slate-500">Author, edit, publish, duplicate, and archive institutional surveys</p>
        </div>
        <Link to="/admin/surveys/new">
          <Button variant="primary" size="sm" icon={Plus}>
            Create New Survey
          </Button>
        </Link>
      </div>

      <Card>
        {/* Header & Filter Controls */}
        <CardHeader className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-sm">Institutional Surveys Table</CardTitle>
              <CardDescription>Total {surveys.length} surveys registered in system</CardDescription>
            </div>
            <SearchBox
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClear={() => setSearch('')}
              placeholder="Search title, ID, code..."
            />
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-gov-slate-100 text-xs">
            <span className="flex items-center gap-1 font-semibold text-gov-slate-600">
              <Filter className="w-3.5 h-3.5 text-gov-slate-400" /> Status:
            </span>
            {['ALL', 'PUBLISHED', 'DRAFT', 'CLOSED', 'ARCHIVED'].map((st) => (
              <button
                key={st}
                onClick={() => { setStatusFilter(st); setCurrentPage(1); }}
                className={`px-2.5 py-1 rounded text-xs font-semibold ${
                  statusFilter === st
                    ? 'bg-gov-blue-900 text-white'
                    : 'bg-gov-slate-100 text-gov-slate-700 hover:bg-gov-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </CardHeader>

        {/* Data Table Content */}
        <CardContent className="p-0 overflow-x-auto">
          {isLoading ? (
            <div className="p-8"><Loader label="Fetching survey repository..." /></div>
          ) : paginatedSurveys.length === 0 ? (
            <EmptyState
              title="No Surveys Found"
              description="No survey records match your current search or filter criteria."
              action={
                <Button variant="outline" size="sm" onClick={() => { setSearch(''); setStatusFilter('ALL'); }}>
                  Reset Filters
                </Button>
              }
            />
          ) : (
            <table className="gov-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Survey Name & Department</th>
                  <th>Languages</th>
                  <th>Questions</th>
                  <th>Responses</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedSurveys.map((survey) => (
                  <tr key={survey.id}>
                    <td className="font-mono text-xs font-semibold text-gov-slate-600">
                      {survey.id}
                      <span className="block text-[10px] text-gov-slate-400">Code: {survey.code}</span>
                    </td>
                    <td>
                      <div className="flex flex-col">
                        <span className="font-semibold text-gov-slate-900">{survey.title}</span>
                        <span className="text-[11px] text-gov-slate-500">{survey.department}</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Globe className="w-3.5 h-3.5 text-gov-blue-700" />
                        <span className="text-xs font-medium">{survey.supportedLanguages?.length || 1} Lang</span>
                      </div>
                    </td>
                    <td className="font-semibold text-gov-slate-800">
                      {survey.questions?.length || 0} Qs
                    </td>
                    <td className="font-semibold text-gov-slate-800">
                      {(survey.responsesCount || 0).toLocaleString()}
                    </td>
                    <td>{getStatusBadge(survey.status)}</td>
                    <td className="text-xs text-gov-slate-500">{survey.createdDate}</td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {/* Action Buttons */}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          title="Preview Survey"
                          onClick={() => window.open(`/survey?code=${survey.code}`, '_blank')}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-gov-blue-700"
                          title="Edit Survey"
                          onClick={() => navigate(`/admin/surveys/${survey.id}/edit`)}
                        >
                          <FileEdit className="w-3.5 h-3.5" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-gov-slate-600"
                          title="Duplicate Survey"
                          onClick={() => handleDuplicate(survey.id)}
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </Button>

                        {survey.status === 'Draft' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-emerald-700"
                            title="Publish Survey"
                            onClick={() => handlePublish(survey.id)}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </Button>
                        )}

                        {survey.status === 'Published' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-amber-700"
                            title="Close Survey"
                            onClick={() => handleClose(survey.id)}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </Button>
                        )}

                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-red-600"
                          title="Delete Survey"
                          onClick={() => setDeleteModalTarget(survey)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={surveys.length}
          pageSize={pageSize}
          onPageChange={(p) => setCurrentPage(p)}
        />
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteModalTarget}
        onClose={() => setDeleteModalTarget(null)}
        title="Confirm Survey Deletion"
        description="Are you sure you want to permanently remove this survey record?"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setDeleteModalTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleDeleteConfirm}>
              Delete Survey
            </Button>
          </>
        }
      >
        <div className="p-3 bg-red-50 border border-red-200 text-red-900 rounded-gov text-xs">
          <strong>Warning:</strong> Deleting <code>{deleteModalTarget?.id}</code> ({deleteModalTarget?.title}) cannot be undone. All responses collected will be purged.
        </div>
      </Modal>
    </div>
  );
};
