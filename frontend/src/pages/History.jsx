import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const History = () => {
  const { complaints } = useCampusStore();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) setSearchTerm(q);
  }, [searchParams]);

  const categories = Array.from(new Set(complaints.map(c => c.category)));

  const filtered = complaints.filter(c => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.policyCode.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    const matchesCategory = categoryFilter === 'ALL' || c.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'RESOLVED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 bg-[#d8e3fb]/50 dark:bg-[#111c2d] text-[#131b2e] dark:text-[#bec6e0] font-label-caps text-[10px] font-semibold rounded border border-[#bec6e0]/60 whitespace-nowrap">
            🟢 Resolved
          </span>
        );
      case 'ACTION_REQUIRED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 bg-[#ffdad6] dark:bg-[#ba1a1a]/20 text-[#ba1a1a] dark:text-[#ffdad6] font-label-caps text-[10px] font-semibold rounded border border-[#ba1a1a]/40 whitespace-nowrap">
            🔴 Action Required
          </span>
        );
      case 'COMMITTEE_REVIEW':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 bg-[#fbe09b]/60 dark:bg-[#6f5c24]/40 text-[#6f5c24] dark:text-[#fbe09b] font-label-caps text-[10px] font-semibold rounded border border-[#6f5c24]/40 whitespace-nowrap">
            🟣 Committee Review
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 bg-[#f8dd98]/50 dark:bg-[#6f5c24]/30 text-[#746128] dark:text-[#fbe09b] font-label-caps text-[10px] font-semibold rounded border border-[#f8dd98] whitespace-nowrap">
            🟠 Under Review
          </span>
        );
    }
  };

  return (
    <div className="py-6 space-y-6 w-full min-w-0 animate-in fade-in duration-300">
      {/* Header */}
      <div className="border-b border-[#c6c6cd]/60 dark:border-[#45464d]/60 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label-caps text-xs uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
            Institutional Grievance Archive
          </span>
          <h1 className="font-headline-xl text-3xl font-bold text-[#0f172a] dark:text-[#dae2fd] mt-0.5 leading-tight">
            Case History & Records
          </h1>
          <p className="font-body-md text-xs sm:text-sm text-[#45464d] dark:text-[#c6c6cd] mt-0.5">
            Complete searchable ledger of submitted grievances, resolutions, and ombuds communications.
          </p>
        </div>

        <Link
          to="/report"
          className="px-4 py-2 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] rounded text-xs font-label-caps uppercase tracking-wider hover:opacity-90 flex items-center gap-1.5 transition-opacity shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]">add_circle</span>
          <span>File New Report</span>
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-4 w-full min-w-0">
        <div>
          <label className="block font-label-caps text-[10px] uppercase tracking-wider text-[#76777d] mb-1">
            Search Text / ID
          </label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[#76777d] text-[18px]">
              search
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by title, ref #, or policy..."
              className="w-full pl-8 pr-3 py-1.5 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-xs text-[#1c1c1a] dark:text-[#e2e2e5]"
            />
          </div>
        </div>

        <div>
          <label className="block font-label-caps text-[10px] uppercase tracking-wider text-[#76777d] mb-1">
            Status Filter
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-1.5 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-xs text-[#1c1c1a] dark:text-[#e2e2e5]"
          >
            <option value="ALL">All Statuses ({complaints.length})</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="ACTION_REQUIRED">Action Required</option>
            <option value="COMMITTEE_REVIEW">Committee Review</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>

        <div>
          <label className="block font-label-caps text-[10px] uppercase tracking-wider text-[#76777d] mb-1">
            Classification
          </label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-1.5 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-xs text-[#1c1c1a] dark:text-[#e2e2e5]"
          >
            <option value="ALL">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Case List */}
      <div className="bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md shadow-xs overflow-hidden w-full min-w-0">
        <div className="overflow-x-auto w-full min-w-0">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-[#f6f3f0] dark:bg-[#131b2e] border-b border-[#c6c6cd]/60 dark:border-[#45464d]/60 font-label-caps text-[11px] uppercase tracking-wider text-[#45464d] dark:text-[#7c839b]">
                <th className="px-6 py-3.5">Ref ID & Grievance Title</th>
                <th className="px-6 py-3.5">Department</th>
                <th className="px-6 py-3.5">Date Filed</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#c6c6cd]/40 dark:divide-[#45464d]/40 text-xs sm:text-sm font-body-md">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-[#76777d]">
                    No cases match the query criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => navigate(`/complaints/${item.id}`)}
                    className="hover:bg-[#f6f3f0]/80 dark:hover:bg-[#292a2e]/60 transition-colors cursor-pointer group"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-[#0f172a] dark:text-[#dae2fd] group-hover:text-[#6f5c24] dark:group-hover:text-[#fbe09b]">
                        {item.title}
                      </div>
                      <div className="font-metadata text-[11px] text-[#76777d] mt-0.5 font-mono">
                        #{item.id} • <span className="font-sans text-[#45464d] dark:text-[#c6c6cd]">{item.policyCode}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-metadata text-xs text-[#45464d] dark:text-[#c6c6cd]">
                      {item.department}
                    </td>
                    <td className="px-6 py-4 font-metadata text-xs text-[#45464d] dark:text-[#c6c6cd] whitespace-nowrap">
                      {item.dateFiled}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <span className="material-symbols-outlined text-[18px] text-[#76777d] group-hover:text-[#0f172a] dark:group-hover:text-[#dae2fd]">
                        chevron_right
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
