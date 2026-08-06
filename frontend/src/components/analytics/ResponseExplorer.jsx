import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { EmptyState } from '../ui/EmptyState';
import { 
  Search, 
  ArrowUpDown, 
  FileSpreadsheet, 
  Eye, 
  CheckSquare, 
  Square, 
  MessageSquare, 
  Building2, 
  MapPin, 
  Calendar, 
  Globe 
} from 'lucide-react';

export const ResponseExplorer = ({ responses = [], isLoading }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [sortField, setSortField] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeResponse, setActiveResponse] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Filter & Search Logic
  const filteredResponses = useMemo(() => {
    return responses.filter((item) => {
      const matchesSearch =
        item.surveyTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.citizenName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.feedbackText.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesSentiment = sentimentFilter === 'all' || item.sentiment.toLowerCase() === sentimentFilter.toLowerCase();
      const matchesLanguage = languageFilter === 'all' || item.language.toLowerCase() === languageFilter.toLowerCase();
      const matchesDepartment = departmentFilter === 'all' || item.department.toLowerCase() === departmentFilter.toLowerCase();

      return matchesSearch && matchesSentiment && matchesLanguage && matchesDepartment;
    });
  }, [responses, searchTerm, sentimentFilter, languageFilter, departmentFilter]);

  // Sort Logic
  const sortedResponses = useMemo(() => {
    return [...filteredResponses].sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredResponses, sortField, sortOrder]);

  // Pagination Logic
  const totalPages = Math.ceil(sortedResponses.length / pageSize) || 1;
  const paginatedResponses = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedResponses.slice(start, start + pageSize);
  }, [sortedResponses, currentPage, pageSize]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedResponses.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedResponses.map((r) => r.id));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExportSelected = (format) => {
    const exportCount = selectedIds.length > 0 ? selectedIds.length : sortedResponses.length;
    alert(`Exported ${exportCount} response records in ${format.toUpperCase()} format successfully.`);
  };

  return (
    <Card className="flex flex-col gap-0 shadow-xs">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gov-slate-200">
        <div>
          <CardTitle className="text-sm font-bold text-gov-slate-900">
            Citizen Response Explorer
          </CardTitle>
          <CardDescription className="text-xs text-gov-slate-500">
            Filter, inspect, and export individual survey submission records
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleExportSelected('CSV')}
            icon={FileSpreadsheet}
          >
            Export Selected ({selectedIds.length > 0 ? selectedIds.length : sortedResponses.length})
          </Button>
        </div>
      </CardHeader>

      {/* Filter and Search Sub-bar */}
      <div className="p-4 bg-gov-slate-50 border-b border-gov-slate-200 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-gov-slate-400" />
          <input
            type="text"
            placeholder="Search response text or ID..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="w-full bg-white pl-8 pr-3 py-1.5 rounded-gov border border-gov-slate-300 focus:outline-none focus:ring-1 focus:ring-gov-blue-600 text-gov-slate-900"
          />
        </div>

        <select
          value={sentimentFilter}
          onChange={(e) => { setSentimentFilter(e.target.value); setCurrentPage(1); }}
          className="bg-white px-2.5 py-1.5 rounded-gov border border-gov-slate-300 focus:ring-1 focus:ring-gov-blue-600 text-gov-slate-900"
        >
          <option value="all">All Sentiments</option>
          <option value="positive">Positive</option>
          <option value="neutral">Neutral</option>
          <option value="negative">Negative</option>
        </select>

        <select
          value={languageFilter}
          onChange={(e) => { setLanguageFilter(e.target.value); setCurrentPage(1); }}
          className="bg-white px-2.5 py-1.5 rounded-gov border border-gov-slate-300 focus:ring-1 focus:ring-gov-blue-600 text-gov-slate-900"
        >
          <option value="all">All Languages</option>
          <option value="English">English</option>
          <option value="Tamil">Tamil</option>
          <option value="Hindi">Hindi</option>
          <option value="Telugu">Telugu</option>
          <option value="Malayalam">Malayalam</option>
          <option value="Gujarati">Gujarati</option>
        </select>

        <select
          value={departmentFilter}
          onChange={(e) => { setDepartmentFilter(e.target.value); setCurrentPage(1); }}
          className="bg-white px-2.5 py-1.5 rounded-gov border border-gov-slate-300 focus:ring-1 focus:ring-gov-blue-600 text-gov-slate-900"
        >
          <option value="all">All Departments</option>
          <option value="Health Dept">Health Dept</option>
          <option value="Urban Dev">Urban Dev</option>
          <option value="Agriculture">Agriculture</option>
          <option value="Transport">Transport</option>
        </select>
      </div>

      {/* Table Area */}
      <CardContent className="p-0 overflow-x-auto min-h-[260px]">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-gov-slate-500 animate-pulse">
            Loading response records...
          </div>
        ) : sortedResponses.length === 0 ? (
          <EmptyState
            title="No Matching Responses Found"
            description="Try expanding your filter parameters or search terms to view response records."
          />
        ) : (
          <table className="gov-table w-full text-xs">
            <thead>
              <tr>
                <th className="w-10 text-center">
                  <button onClick={toggleSelectAll} aria-label="Select all rows">
                    {selectedIds.length === paginatedResponses.length && paginatedResponses.length > 0 ? (
                      <CheckSquare className="w-4 h-4 text-gov-blue-800" />
                    ) : (
                      <Square className="w-4 h-4 text-gov-slate-400" />
                    )}
                  </button>
                </th>
                <th onClick={() => handleSort('id')} className="cursor-pointer">
                  <div className="flex items-center gap-1">
                    <span>Response ID</span>
                    <ArrowUpDown className="w-3 h-3 text-gov-slate-400" />
                  </div>
                </th>
                <th>Survey Title</th>
                <th>Department</th>
                <th>Language</th>
                <th>Sentiment</th>
                <th onClick={() => handleSort('date')} className="cursor-pointer">
                  <div className="flex items-center gap-1">
                    <span>Submitted Date</span>
                    <ArrowUpDown className="w-3 h-3 text-gov-slate-400" />
                  </div>
                </th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedResponses.map((row) => {
                const isSelected = selectedIds.includes(row.id);
                return (
                  <tr key={row.id} className={isSelected ? 'bg-gov-blue-50/50' : ''}>
                    <td className="text-center">
                      <button onClick={() => toggleSelectOne(row.id)} aria-label={`Select row ${row.id}`}>
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-gov-blue-800" />
                        ) : (
                          <Square className="w-4 h-4 text-gov-slate-400" />
                        )}
                      </button>
                    </td>
                    <td className="font-mono font-bold text-gov-slate-800">{row.id}</td>
                    <td>
                      <div className="flex flex-col">
                        <span className="font-semibold text-gov-slate-900">{row.surveyTitle}</span>
                        <span className="text-[10px] text-gov-slate-500">{row.district}</span>
                      </div>
                    </td>
                    <td className="text-gov-slate-700">{row.department}</td>
                    <td>
                      <Badge variant="neutral" size="sm">{row.language}</Badge>
                    </td>
                    <td>
                      <Badge 
                        variant={row.sentiment === 'Positive' ? 'success' : row.sentiment === 'Negative' ? 'danger' : 'warning'} 
                        size="sm"
                      >
                        {row.sentiment}
                      </Badge>
                    </td>
                    <td className="font-mono text-gov-slate-600 text-[11px]">{row.date}</td>
                    <td className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setActiveResponse(row)}
                        icon={Eye}
                        className="text-xs text-gov-blue-800"
                      >
                        Inspect
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </CardContent>

      {/* Pagination Footer */}
      <CardFooter className="flex items-center justify-between border-t border-gov-slate-200 py-3 text-xs">
        <span className="text-gov-slate-500">
          Showing {sortedResponses.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{' '}
          {Math.min(currentPage * pageSize, sortedResponses.length)} of {sortedResponses.length} entries
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="px-3 py-1 bg-gov-slate-100 rounded text-gov-slate-800 font-semibold">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      </CardFooter>

      {/* Detail Inspection Modal Drawer */}
      {activeResponse && (
        <Modal
          isOpen={!!activeResponse}
          onClose={() => setActiveResponse(null)}
          title={`Response Record Details - ${activeResponse.id}`}
        >
          <div className="flex flex-col gap-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3 bg-gov-slate-50 rounded-gov border border-gov-slate-200">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-gov-blue-700" />
                <div>
                  <span className="text-[10px] text-gov-slate-500 block">Department</span>
                  <span className="font-semibold text-gov-slate-900">{activeResponse.department}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gov-blue-700" />
                <div>
                  <span className="text-[10px] text-gov-slate-500 block">District Location</span>
                  <span className="font-semibold text-gov-slate-900">{activeResponse.district}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-gov-blue-700" />
                <div>
                  <span className="text-[10px] text-gov-slate-500 block">Submission Language</span>
                  <span className="font-semibold text-gov-slate-900">{activeResponse.language}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gov-blue-700" />
                <div>
                  <span className="text-[10px] text-gov-slate-500 block">Timestamp</span>
                  <span className="font-mono font-semibold text-gov-slate-900">{activeResponse.date}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-semibold text-gov-slate-800">Target Survey:</span>
              <p className="p-2.5 bg-white border border-gov-slate-200 rounded font-medium text-gov-slate-900">
                {activeResponse.surveyTitle} ({activeResponse.surveyId})
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gov-slate-800 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-gov-blue-700" /> Citizen Feedback Text
                </span>
                <Badge variant={activeResponse.sentiment === 'Positive' ? 'success' : 'danger'} size="sm">
                  {activeResponse.sentiment} Sentiment
                </Badge>
              </div>
              <p className="p-3 bg-gov-slate-50 border border-gov-slate-200 rounded text-gov-slate-800 italic leading-relaxed">
                "{activeResponse.feedbackText}"
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="primary" size="sm" onClick={() => setActiveResponse(null)}>
                Close Record
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </Card>
  );
};
