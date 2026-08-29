import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const AdminDashboard = () => {
  const { complaints, adminMetrics, updateComplaintStatus, user } = useCampusStore();
  const navigate = useNavigate();

  const [triageFilter, setTriageFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Triage Action Modal State
  const [selectedCaseForAction, setSelectedCaseForAction] = useState(null);
  const [officerNote, setOfficerNote] = useState('');
  const [actionStatus, setActionStatus] = useState('In Progress');
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const CATEGORIES = [
    'ALL',
    'Classroom',
    'Hostel / Student Housing',
    'Campus Infrastructure',
    'Electricity',
    'Water',
    'Cleanliness',
    'Parking',
    'Other'
  ];

  const STATUSES = [
    'ALL',
    'Submitted',
    'Under Review',
    'In Progress',
    'Resolved',
    'Rejected'
  ];

  const PRIORITIES = [
    'ALL',
    'Urgent',
    'High',
    'Medium',
    'Low'
  ];

  const filteredCases = complaints.filter(c => {
    // Status Filter
    if (triageFilter !== 'ALL') {
      const normStatus = (c.status || '').toUpperCase().replace(/_/g, ' ');
      const normFilter = triageFilter.toUpperCase().replace(/_/g, ' ');
      if (!normStatus.includes(normFilter)) return false;
    }

    // Category Filter
    if (categoryFilter !== 'ALL') {
      if (c.category !== categoryFilter) return false;
    }

    // Priority Filter
    if (priorityFilter !== 'ALL') {
      const p = (c.priority || c.severity || '').toUpperCase();
      if (p !== priorityFilter.toUpperCase()) return false;
    }

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        c.title?.toLowerCase().includes(q) ||
        c.id?.toLowerCase().includes(q) ||
        c.studentName?.toLowerCase().includes(q) ||
        c.studentUsn?.toLowerCase().includes(q) ||
        c.location?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
      );
    }

    return true;
  });

  const handleExecuteTriage = (e) => {
    e.preventDefault();
    if (!selectedCaseForAction) return;

    updateComplaintStatus(
      selectedCaseForAction.id,
      actionStatus,
      actionStatus,
      officerNote || `Status marked as ${actionStatus} by Facilities Administrator.`
    );

    setSelectedCaseForAction(null);
    setOfficerNote('');
  };

  const handleExportComplianceReport = () => {
    setDownloadSuccess(true);
    setTimeout(() => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
        generatedAt: new Date().toISOString(),
        institution: "Smart Campus Infrastructure & Ombudsperson Directorate",
        adminOfficer: user?.name || "Oversight Administrator",
        totalCases: complaints.length,
        cases: complaints
      }, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `Smart_Campus_Grievance_Report_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      setDownloadSuccess(false);
    }, 600);
  };

  const getStatusBadge = (status) => {
    const s = (status || '').toUpperCase();
    if (s.includes('RESOLVED')) {
      return <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-semibold rounded-md border border-emerald-300 dark:border-emerald-700">✓ Resolved</span>;
    }
    if (s.includes('PROGRESS') || s.includes('ACTION') || s.includes('COMMITTEE')) {
      return <span className="px-2.5 py-1 bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 text-xs font-semibold rounded-md border border-blue-300 dark:border-blue-700">⚡ In Progress</span>;
    }
    if (s.includes('REJECTED')) {
      return <span className="px-2.5 py-1 bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 text-xs font-semibold rounded-md border border-rose-300 dark:border-rose-700">✕ Rejected</span>;
    }
    if (s.includes('SUBMITTED')) {
      return <span className="px-2.5 py-1 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-xs font-semibold rounded-md border border-amber-300 dark:border-amber-700">⏳ Submitted</span>;
    }
    return <span className="px-2.5 py-1 bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 text-xs font-semibold rounded-md border border-purple-300 dark:border-purple-700">🔍 Under Review</span>;
  };

  return (
    <div className="py-6 space-y-8 w-full min-w-0">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#c6c6cd]/50 dark:border-[#45464d]/50 pb-6">
        <div>
          <span className="font-label-caps text-xs uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
            Institutional Oversight Directorate
          </span>
          <h1 className="font-headline-xl text-2xl sm:text-3xl font-bold text-[#0f172a] dark:text-[#dae2fd] mt-1">
            Admin Grievance & Damage Triage
          </h1>
          <p className="text-xs text-[#76777d] mt-1">
            Logged in as <strong className="text-[#0f172a] dark:text-white">{user?.name}</strong> (Facilities & Ombuds Officer)
          </p>
        </div>

        <button
          onClick={handleExportComplianceReport}
          className="bg-[#0f172a] dark:bg-[#3b82f6] text-white px-5 py-2.5 rounded-xl text-xs font-label-caps uppercase tracking-wider hover:opacity-90 transition-all flex items-center space-x-2 shadow-sm self-start md:self-auto"
        >
          <span className="material-symbols-outlined text-[18px]">download</span>
          <span>{downloadSuccess ? 'Exporting...' : 'Export Audit Report'}</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#131b2e] rounded-xl p-4 border border-[#c6c6cd]/50 dark:border-[#45464d]/50 shadow-xs">
          <div className="text-xs font-label-caps uppercase text-[#76777d]">Total Caseload</div>
          <div className="text-2xl font-bold text-[#0f172a] dark:text-white mt-1">{complaints.length}</div>
          <div className="text-[11px] text-gray-400">All Campus Sections</div>
        </div>

        <div className="bg-white dark:bg-[#131b2e] rounded-xl p-4 border border-amber-200 dark:border-amber-900/50 shadow-xs">
          <div className="text-xs font-label-caps uppercase text-amber-700 dark:text-amber-400">Needs Triage</div>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-300 mt-1">
            {complaints.filter(c => c.status === 'Submitted' || c.status === 'Under Review').length}
          </div>
          <div className="text-[11px] text-gray-400">Pending Officer Action</div>
        </div>

        <div className="bg-white dark:bg-[#131b2e] rounded-xl p-4 border border-blue-200 dark:border-blue-900/50 shadow-xs">
          <div className="text-xs font-label-caps uppercase text-blue-700 dark:text-blue-400">Under Repair</div>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-300 mt-1">
            {complaints.filter(c => c.status === 'In Progress' || c.status === 'ACTION_REQUIRED').length}
          </div>
          <div className="text-[11px] text-gray-400">Assigned Crews</div>
        </div>

        <div className="bg-white dark:bg-[#131b2e] rounded-xl p-4 border border-emerald-200 dark:border-emerald-900/50 shadow-xs">
          <div className="text-xs font-label-caps uppercase text-emerald-700 dark:text-emerald-400">Remediated</div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-300 mt-1">
            {complaints.filter(c => c.status === 'Resolved' || c.status === 'RESOLVED').length}
          </div>
          <div className="text-[11px] text-gray-400">100% SLA Compliance</div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-[#131b2e] p-5 rounded-2xl border border-[#c6c6cd]/60 dark:border-[#45464d]/60 space-y-4 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {/* Search */}
          <div className="sm:col-span-1">
            <label className="block text-[11px] font-label-caps uppercase text-[#76777d] mb-1">Search Keyword</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[18px]">
                search
              </span>
              <input
                type="text"
                placeholder="ID, title, student..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#0f172a] text-xs text-[#0f172a] dark:text-white"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[11px] font-label-caps uppercase text-[#76777d] mb-1">Filter by Status</label>
            <select
              value={triageFilter}
              onChange={(e) => setTriageFilter(e.target.value)}
              className="w-full py-2 px-3 rounded-lg border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#0f172a] text-xs text-[#0f172a] dark:text-white"
            >
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-[11px] font-label-caps uppercase text-[#76777d] mb-1">Filter by Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full py-2 px-3 rounded-lg border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#0f172a] text-xs text-[#0f172a] dark:text-white"
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <label className="block text-[11px] font-label-caps uppercase text-[#76777d] mb-1">Filter by Priority</label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full py-2 px-3 rounded-lg border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#0f172a] text-xs text-[#0f172a] dark:text-white"
            >
              {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Cases Table / Cards */}
      <div className="bg-white dark:bg-[#131b2e] rounded-2xl border border-[#c6c6cd]/60 dark:border-[#45464d]/60 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-[#c6c6cd]/40 dark:border-[#45464d]/40 flex justify-between items-center">
          <h2 className="font-headline-md text-base font-bold text-[#0f172a] dark:text-white">
            Grievances & Incident Triage ({filteredCases.length})
          </h2>
        </div>

        {filteredCases.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#76777d]">
            No grievances match the specified administrative criteria.
          </div>
        ) : (
          <div className="divide-y divide-[#c6c6cd]/30 dark:divide-[#45464d]/30">
            {filteredCases.map(item => (
              <div key={item.id} className="p-5 sm:p-6 hover:bg-[#f8fafc] dark:hover:bg-[#162035] transition-colors">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Main Details */}
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#0f172a] dark:text-white bg-[#f0edea] dark:bg-[#1e293b] px-2 py-0.5 rounded">
                        {item.id}
                      </span>
                      <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-900">
                        {item.category}
                      </span>
                      <span className="text-xs text-gray-500">
                        Priority: <strong className={item.priority === 'Urgent' ? 'text-red-500' : 'text-gray-700 dark:text-gray-300'}>{item.priority || item.severity}</strong>
                      </span>
                    </div>

                    <h3 className="font-headline-md text-base font-bold text-[#0f172a] dark:text-white">
                      <Link to={`/complaints/${item.id}`} className="hover:underline">
                        {item.title}
                      </Link>
                    </h3>

                    <p className="text-xs text-gray-600 dark:text-gray-300">
                      {item.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-gray-500 pt-1">
                      <span>Reporter: <strong>{item.isAnonymous ? 'Confidential Scholar' : (item.studentName || 'Student')}</strong></span>
                      <span>Location: <strong>{item.location || 'Campus Facilities'}</strong></span>
                      <span>Date: {item.dateFiled || 'Recently'}</span>
                      {item.aiPrediction && (
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center space-x-1">
                          <span className="material-symbols-outlined text-[13px]">smart_toy</span>
                          <span>AI: {item.aiPrediction.predictedCategory} ({item.aiPrediction.confidencePercent || item.aiPrediction.confidence + '%'})</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions & Status */}
                  <div className="flex lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0">
                    <div>{getStatusBadge(item.status)}</div>
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCaseForAction(item);
                          setActionStatus(item.status || 'In Progress');
                        }}
                        className="bg-[#0f172a] dark:bg-[#3b82f6] text-white px-3.5 py-1.5 rounded-lg text-xs font-label-caps uppercase hover:opacity-90 transition-all flex items-center space-x-1"
                      >
                        <span className="material-symbols-outlined text-[14px]">tune</span>
                        <span>Update Status</span>
                      </button>
                      <Link
                        to={`/complaints/${item.id}`}
                        className="p-1.5 rounded-lg border border-[#c6c6cd] dark:border-[#45464d] text-gray-600 dark:text-gray-300 hover:bg-[#f0edea] dark:hover:bg-[#1e293b]"
                        title="View Full Case"
                      >
                        <span className="material-symbols-outlined text-[16px]">visibility</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Administrative Status Triage Modal */}
      {selectedCaseForAction && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#131b2e] rounded-2xl max-w-lg w-full p-6 space-y-5 border border-[#c6c6cd]/60 dark:border-[#45464d]/60 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-label-caps uppercase text-[#6f5c24] dark:text-[#fbe09b]">
                  Administrative Status Triage
                </span>
                <h3 className="font-headline-md text-lg font-bold text-[#0f172a] dark:text-white">
                  Update Case #{selectedCaseForAction.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCaseForAction(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleExecuteTriage} className="space-y-4">
              <div>
                <label className="block text-xs font-label-caps uppercase text-[#76777d] mb-1">
                  Assign New Status
                </label>
                <select
                  value={actionStatus}
                  onChange={(e) => setActionStatus(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-lg border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] text-sm text-[#0f172a] dark:text-white font-semibold"
                >
                  <option value="Submitted">Submitted</option>
                  <option value="Under Review">Under Review</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#76777d] mb-1">
                  Officer Remediation Note / Audit Reason
                </label>
                <textarea
                  rows={3}
                  value={officerNote}
                  onChange={(e) => setOfficerNote(e.target.value)}
                  placeholder="e.g. Dispatched structural maintenance crew to seal wall fissure; remediation scheduled for completion within 12 hours..."
                  className="w-full py-2 px-3 rounded-lg border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] text-xs text-[#0f172a] dark:text-white"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-[#c6c6cd]/40 dark:border-[#45464d]/40">
                <button
                  type="button"
                  onClick={() => setSelectedCaseForAction(null)}
                  className="px-4 py-2 border border-[#c6c6cd] dark:border-[#45464d] rounded-lg text-xs font-label-caps uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#0f172a] dark:bg-[#3b82f6] text-white px-6 py-2 rounded-lg text-xs font-label-caps uppercase tracking-wider hover:opacity-90 shadow-sm"
                >
                  Save Status Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
