import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const Dashboard = () => {
  const { user, complaints } = useCampusStore();
  const navigate = useNavigate();

  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Compute metrics
  const totalCount = complaints.length;
  const submittedCount = complaints.filter(c => c.status === 'Submitted').length;
  const underReviewCount = complaints.filter(c => c.status === 'Under Review' || c.status === 'UNDER_REVIEW').length;
  const inProgressCount = complaints.filter(c => c.status === 'In Progress' || c.status === 'ACTION_REQUIRED' || c.status === 'COMMITTEE_REVIEW').length;
  const resolvedCount = complaints.filter(c => c.status === 'Resolved' || c.status === 'RESOLVED').length;

  const filteredComplaints = complaints.filter(c => {
    // Status Filter
    if (filterStatus !== 'ALL') {
      const normStatus = (c.status || '').toUpperCase().replace(/_/g, ' ');
      const normFilter = filterStatus.toUpperCase().replace(/_/g, ' ');
      if (!normStatus.includes(normFilter)) return false;
    }
    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        c.title?.toLowerCase().includes(q) ||
        c.id?.toLowerCase().includes(q) ||
        c.category?.toLowerCase().includes(q) ||
        c.location?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getStatusBadge = (status) => {
    const s = (status || '').toUpperCase();
    if (s.includes('RESOLVED')) {
      return (
        <span className="inline-flex items-center px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-xs font-semibold rounded-md border border-emerald-300 dark:border-emerald-700">
          ✓ Resolved
        </span>
      );
    }
    if (s.includes('PROGRESS') || s.includes('ACTION') || s.includes('COMMITTEE')) {
      return (
        <span className="inline-flex items-center px-2.5 py-1 bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 text-xs font-semibold rounded-md border border-blue-300 dark:border-blue-700">
          ⚡ In Progress
        </span>
      );
    }
    if (s.includes('REJECTED')) {
      return (
        <span className="inline-flex items-center px-2.5 py-1 bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 text-xs font-semibold rounded-md border border-rose-300 dark:border-rose-700">
          ✕ Rejected
        </span>
      );
    }
    if (s.includes('SUBMITTED')) {
      return (
        <span className="inline-flex items-center px-2.5 py-1 bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 text-xs font-semibold rounded-md border border-amber-300 dark:border-amber-700">
          ⏳ Submitted
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-1 bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300 text-xs font-semibold rounded-md border border-purple-300 dark:border-purple-700">
        🔍 Under Review
      </span>
    );
  };

  const getPriorityBadge = (priority) => {
    const p = (priority || '').toUpperCase();
    if (p === 'URGENT') return <span className="text-[11px] font-bold text-red-600 dark:text-red-400">URGENT</span>;
    if (p === 'HIGH') return <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">HIGH</span>;
    return <span className="text-[11px] text-gray-500">{priority || 'MEDIUM'}</span>;
  };

  return (
    <div className="py-6 space-y-8 w-full min-w-0">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#c6c6cd]/50 dark:border-[#45464d]/50 pb-6">
        <div>
          <span className="font-label-caps text-xs uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
            Student Portal • Campus Infrastructure Hub
          </span>
          <h1 className="font-headline-xl text-2xl sm:text-3xl font-bold text-[#0f172a] dark:text-[#dae2fd] mt-1">
            Grievances & Damage Reports
          </h1>
          <p className="text-xs text-[#76777d] mt-1">
            Welcome back, <strong className="text-[#0f172a] dark:text-white">{user?.name}</strong> ({user?.usn || '1RV22CS104'})
          </p>
        </div>

        <Link
          to="/report"
          className="bg-[#0f172a] dark:bg-[#3b82f6] text-white px-5 py-3 rounded-xl text-xs font-label-caps uppercase tracking-wider hover:opacity-90 transition-all flex items-center space-x-2 shadow-sm self-start md:self-auto"
        >
          <span className="material-symbols-outlined text-[18px]">add_circle</span>
          <span>Submit Campus Grievance</span>
        </Link>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#131b2e] rounded-xl p-4 border border-[#c6c6cd]/50 dark:border-[#45464d]/50 shadow-xs">
          <div className="text-xs font-label-caps uppercase text-[#76777d]">Total Filed</div>
          <div className="text-2xl font-bold text-[#0f172a] dark:text-white mt-1">{totalCount}</div>
          <div className="text-[11px] text-gray-400 mt-0.5">Campus Reports</div>
        </div>

        <div className="bg-white dark:bg-[#131b2e] rounded-xl p-4 border border-amber-200 dark:border-amber-900/50 shadow-xs">
          <div className="text-xs font-label-caps uppercase text-amber-700 dark:text-amber-400">Under Triage</div>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-300 mt-1">{submittedCount + underReviewCount}</div>
          <div className="text-[11px] text-gray-400 mt-0.5">Submitted / In Review</div>
        </div>

        <div className="bg-white dark:bg-[#131b2e] rounded-xl p-4 border border-blue-200 dark:border-blue-900/50 shadow-xs">
          <div className="text-xs font-label-caps uppercase text-blue-700 dark:text-blue-400">In Progress</div>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-300 mt-1">{inProgressCount}</div>
          <div className="text-[11px] text-gray-400 mt-0.5">Dispatched for Repair</div>
        </div>

        <div className="bg-white dark:bg-[#131b2e] rounded-xl p-4 border border-emerald-200 dark:border-emerald-900/50 shadow-xs">
          <div className="text-xs font-label-caps uppercase text-emerald-700 dark:text-emerald-400">Resolved</div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-300 mt-1">{resolvedCount}</div>
          <div className="text-[11px] text-gray-400 mt-0.5">Successfully Closed</div>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-[#131b2e] p-4 rounded-xl border border-[#c6c6cd]/50 dark:border-[#45464d]/50">
        {/* Status Pills */}
        <div className="flex flex-wrap gap-1.5 w-full sm:w-auto">
          {['ALL', 'Submitted', 'Under Review', 'In Progress', 'Resolved'].map(st => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-label-caps uppercase transition-all ${
                filterStatus === st
                  ? 'bg-[#0f172a] text-white dark:bg-[#3b82f6] font-bold shadow-xs'
                  : 'bg-[#f0edea] dark:bg-[#1e293b] text-[#45464d] dark:text-[#94a3b8] hover:bg-[#e4e1de]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Search Field */}
        <div className="relative w-full sm:w-64">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[18px]">
            search
          </span>
          <input
            type="text"
            placeholder="Search grievances..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded-lg border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#0f172a] text-xs text-[#0f172a] dark:text-white"
          />
        </div>
      </div>

      {/* Grievances List */}
      <div className="space-y-4">
        {filteredComplaints.length === 0 ? (
          <div className="bg-white dark:bg-[#131b2e] rounded-2xl p-12 text-center border border-[#c6c6cd]/50 dark:border-[#45464d]/50 space-y-4">
            <span className="material-symbols-outlined text-[48px] text-gray-400">inbox</span>
            <h3 className="font-headline-md text-base font-semibold text-[#0f172a] dark:text-white">
              No Grievances Found
            </h3>
            <p className="text-xs text-gray-400 max-w-sm mx-auto">
              No reported issues match your active status or search filter.
            </p>
            <Link
              to="/report"
              className="inline-block bg-[#0f172a] dark:bg-[#3b82f6] text-white px-5 py-2.5 rounded-lg text-xs font-label-caps uppercase tracking-wider"
            >
              File a Campus Grievance
            </Link>
          </div>
        ) : (
          filteredComplaints.map(item => (
            <div
              key={item.id}
              className="bg-white dark:bg-[#131b2e] rounded-2xl border border-[#c6c6cd]/60 dark:border-[#45464d]/60 p-5 sm:p-6 shadow-xs hover:border-[#0f172a] dark:hover:border-[#3b82f6] transition-all group"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  {/* Category & ID Header */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#0f172a] dark:text-white bg-[#f0edea] dark:bg-[#1e293b] px-2 py-0.5 rounded">
                      {item.id}
                    </span>
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-900">
                      {item.category}
                    </span>
                    <span className="text-xs text-gray-400">• Priority: {getPriorityBadge(item.priority || item.severity)}</span>
                  </div>

                  {/* Title */}
                  <h3 className="font-headline-md text-base font-bold text-[#0f172a] dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    <Link to={`/complaints/${item.id}`}>{item.title}</Link>
                  </h3>

                  {/* Location & Summary */}
                  <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-2">
                    {item.description}
                  </p>

                  {/* Meta Details */}
                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-gray-500 pt-1">
                    <span className="flex items-center space-x-1">
                      <span className="material-symbols-outlined text-[14px]">location_on</span>
                      <span>{item.location || 'Campus Facilities'}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                      <span>Filed: {item.dateFiled || 'Recently'}</span>
                    </span>
                    {item.aiPrediction && (
                      <span className="flex items-center space-x-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                        <span className="material-symbols-outlined text-[14px]">smart_toy</span>
                        <span>AI Verified: {item.aiPrediction.predictedCategory} ({item.aiPrediction.confidencePercent || item.aiPrediction.confidence + '%'})</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Right Column: Status & Action */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                  <div>{getStatusBadge(item.status)}</div>
                  <Link
                    to={`/complaints/${item.id}`}
                    className="text-xs font-label-caps uppercase text-[#0f172a] dark:text-[#dae2fd] hover:text-blue-600 dark:hover:text-blue-400 flex items-center space-x-1 underline underline-offset-4"
                  >
                    <span>View Timeline</span>
                    <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
