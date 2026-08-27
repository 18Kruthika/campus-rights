import React, { useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const Dashboard = () => {
  const { user, complaints } = useCampusStore();
  const navigate = useNavigate();
  const outletContext = useOutletContext();
  const openConsultation = outletContext?.openConsultation || (() => {});

  const [filterStatus, setFilterStatus] = useState('ALL');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [showPolicyNoticeModal, setShowPolicyNoticeModal] = useState(false);

  // Compute metrics
  const activeCount = complaints.filter(c => c.status === 'UNDER_REVIEW' || c.status === 'COMMITTEE_REVIEW').length;
  const resolvedCount = complaints.filter(c => c.status === 'RESOLVED').length;
  const pendingActionCount = complaints.filter(c => c.status === 'ACTION_REQUIRED').length;

  const filteredComplaints = complaints.filter(c => {
    if (filterStatus === 'ALL') return true;
    return c.status === filterStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'RESOLVED':
        return (
          <span className="inline-flex items-center px-2.5 py-1 bg-[#d8e3fb]/40 dark:bg-[#111c2d] text-[#131b2e] dark:text-[#bec6e0] font-label-caps text-[11px] font-semibold rounded border border-[#bec6e0]/40 whitespace-nowrap">
            🟢 Resolved
          </span>
        );
      case 'ACTION_REQUIRED':
        return (
          <span className="inline-flex items-center px-2.5 py-1 bg-[#ffdad6] dark:bg-[#ba1a1a]/20 text-[#ba1a1a] dark:text-[#ffdad6] font-label-caps text-[11px] font-semibold rounded border border-[#ba1a1a]/30 whitespace-nowrap">
            🔴 Action Required
          </span>
        );
      case 'COMMITTEE_REVIEW':
        return (
          <span className="inline-flex items-center px-2.5 py-1 bg-[#fbe09b]/50 dark:bg-[#6f5c24]/40 text-[#6f5c24] dark:text-[#fbe09b] font-label-caps text-[11px] font-semibold rounded border border-[#6f5c24]/30 whitespace-nowrap">
            🟣 Committee Review
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 bg-[#f8dd98]/40 dark:bg-[#6f5c24]/30 text-[#746128] dark:text-[#fbe09b] font-label-caps text-[11px] font-semibold rounded border border-[#f8dd98] whitespace-nowrap">
            🟠 Under Review
          </span>
        );
    }
  };

  return (
    <div className="py-6 space-y-8 w-full min-w-0 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#c6c6cd]/50 dark:border-[#45464d]/50 pb-6">
        <div>
          <span className="font-label-caps text-xs uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
            Institutional Case Registry
          </span>
          <h1 className="font-display-lg text-3xl sm:text-4xl md:text-5xl text-[#0f172a] dark:text-[#dae2fd] mt-1 leading-tight">
            Dashboard
          </h1>
          <p className="font-body-lg text-sm sm:text-base text-[#45464d] dark:text-[#c6c6cd] mt-1 max-w-3xl">
            Overview of your academic integrity filings, student rights cases, and institutional notices.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/report"
            className="px-5 py-2.5 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] font-label-caps text-xs uppercase tracking-wider rounded hover:opacity-90 transition-all flex items-center gap-2 shadow-xs"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            <span>New Grievance Report</span>
          </Link>
        </div>
      </div>

      {/* Bento Metric Cards Row (12 cols) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 w-full min-w-0">
        {/* Card 1: Active Complaints */}
        <div
          onClick={() => navigate('/history')}
          className="cursor-pointer bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] p-6 rounded-md relative group overflow-hidden hover:border-[#0f172a] dark:hover:border-[#bec6e0] transition-all shadow-xs"
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-[#f0edea] dark:bg-[#292a2e] rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div>
              <h3 className="font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                Active Complaints
              </h3>
              <div className="flex items-baseline space-x-3 mb-4">
                <span className="font-headline-xl text-3xl sm:text-4xl font-bold text-[#0f172a] dark:text-[#dae2fd] leading-none">
                  {activeCount}
                </span>
                <span className="font-metadata text-xs text-[#ba1a1a] flex items-center">
                  <span className="material-symbols-outlined text-[16px] mr-0.5">trending_up</span>
                  +1 this week
                </span>
              </div>
            </div>
            <div className="pt-4 border-t border-[#c6c6cd]/40 dark:border-[#45464d]/40 flex justify-between items-center text-xs font-metadata text-[#45464d] dark:text-[#bec6e0] group-hover:text-[#0f172a] dark:group-hover:text-[#dae2fd]">
              <span>View all active cases</span>
              <span className="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-1">
                arrow_forward
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Resolved Issues */}
        <div
          onClick={() => {
            setFilterStatus('RESOLVED');
          }}
          className="cursor-pointer bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] p-6 rounded-md relative group overflow-hidden hover:border-[#0f172a] dark:hover:border-[#bec6e0] transition-all shadow-xs"
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-[#f0edea] dark:bg-[#292a2e] rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div>
              <h3 className="font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                Resolved Issues
              </h3>
              <div className="flex items-baseline space-x-3 mb-4">
                <span className="font-headline-xl text-3xl sm:text-4xl font-bold text-[#0f172a] dark:text-[#dae2fd] leading-none">
                  {resolvedCount}
                </span>
                <span className="font-metadata text-xs text-[#6f5c24] dark:text-[#fbe09b] flex items-center">
                  <span className="material-symbols-outlined text-[16px] mr-0.5">check_circle</span>
                  100% resolution rate
                </span>
              </div>
            </div>
            <div className="pt-4 border-t border-[#c6c6cd]/40 dark:border-[#45464d]/40 flex justify-between items-center text-xs font-metadata text-[#45464d] dark:text-[#bec6e0] group-hover:text-[#0f172a] dark:group-hover:text-[#dae2fd]">
              <span>View completed archive</span>
              <span className="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-1">
                arrow_forward
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Pending Actions */}
        <div
          onClick={() => {
            const pending = complaints.find(c => c.status === 'ACTION_REQUIRED');
            if (pending) navigate(`/complaints/${pending.id}`);
          }}
          className="cursor-pointer bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] p-6 rounded-md relative group overflow-hidden hover:border-[#0f172a] dark:hover:border-[#bec6e0] transition-all shadow-xs sm:col-span-2 lg:col-span-1"
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-[#f8dd98]/40 dark:bg-[#6f5c24]/30 rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div>
              <h3 className="font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                Pending Actions
              </h3>
              <div className="flex items-baseline space-x-3 mb-4">
                <span className="font-headline-xl text-3xl sm:text-4xl font-bold text-[#0f172a] dark:text-[#dae2fd] leading-none">
                  {pendingActionCount}
                </span>
                <span className="font-metadata text-xs text-[#ba1a1a] flex items-center font-medium">
                  <span className="material-symbols-outlined text-[16px] mr-0.5">priority_high</span>
                  Action required
                </span>
              </div>
            </div>
            <div className="pt-4 border-t border-[#c6c6cd]/40 dark:border-[#45464d]/40 flex justify-between items-center text-xs font-metadata text-[#0f172a] dark:text-[#dae2fd] font-semibold group-hover:underline">
              <span>Review documents</span>
              <span className="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-1">
                arrow_forward
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content & Side Column Grid (12 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full min-w-0">
        {/* Main Activity Table Column (8 cols) */}
        <div className="lg:col-span-8 min-w-0 space-y-6">
          <div className="bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md shadow-xs overflow-hidden w-full">
            {/* Table Top Header with Filter */}
            <div className="px-6 py-4 border-b border-[#c6c6cd]/60 dark:border-[#45464d]/60 flex flex-wrap justify-between items-center gap-3">
              <div>
                <h2 className="font-headline-lg text-lg sm:text-xl font-bold text-[#0f172a] dark:text-[#dae2fd]">
                  Recent Activity
                </h2>
                <p className="font-metadata text-xs text-[#45464d] dark:text-[#c6c6cd]">
                  Official case audit records and status trackers
                </p>
              </div>

              {/* Filter Pills / Dropdown */}
              <div className="flex items-center space-x-2 relative">
                <button
                  onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                  className="font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#bec6e0] hover:text-[#0f172a] dark:hover:text-[#dae2fd] flex items-center px-3 py-1.5 rounded border border-[#c6c6cd] dark:border-[#45464d] bg-[#f0edea] dark:bg-[#131b2e] transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px] mr-1">filter_list</span>
                  <span>Filter: {filterStatus}</span>
                </button>

                {showFilterDropdown && (
                  <div className="absolute right-0 top-full mt-1 w-44 bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded shadow-lg py-1 z-20 font-label-caps text-xs">
                    {['ALL', 'UNDER_REVIEW', 'ACTION_REQUIRED', 'COMMITTEE_REVIEW', 'RESOLVED'].map(st => (
                      <button
                        key={st}
                        onClick={() => {
                          setFilterStatus(st);
                          setShowFilterDropdown(false);
                        }}
                        className={`w-full text-left px-3 py-2 hover:bg-[#f6f3f0] dark:hover:bg-[#292a2e] ${
                          filterStatus === st ? 'font-bold text-[#0f172a] dark:text-[#fbe09b]' : 'text-[#45464d] dark:text-[#c6c6cd]'
                        }`}
                      >
                        {st.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Table with responsive container */}
            <div className="overflow-x-auto w-full min-w-0">
              <table className="w-full text-left border-collapse min-w-[540px]">
                <thead>
                  <tr className="bg-[#f6f3f0] dark:bg-[#131b2e] border-b border-[#c6c6cd]/60 dark:border-[#45464d]/60 font-label-caps text-[11px] uppercase tracking-wider text-[#45464d] dark:text-[#7c839b]">
                    <th className="px-6 py-3.5">Case ID / Grievance Description</th>
                    <th className="px-6 py-3.5">Date Filed</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#c6c6cd]/40 dark:divide-[#45464d]/40 text-sm font-body-md">
                  {filteredComplaints.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-12 text-center text-[#76777d]">
                        No grievance cases match the selected filter.
                      </td>
                    </tr>
                  ) : (
                    filteredComplaints.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => navigate(`/complaints/${item.id}`)}
                        className="hover:bg-[#f6f3f0]/80 dark:hover:bg-[#292a2e]/60 transition-colors cursor-pointer group"
                      >
                        <td className="px-6 py-4">
                          <div className="font-semibold text-[#0f172a] dark:text-[#dae2fd] group-hover:text-[#6f5c24] dark:group-hover:text-[#fbe09b] transition-colors line-clamp-1">
                            {item.title}
                          </div>
                          <div className="font-metadata text-xs text-[#76777d] mt-0.5">
                            Ref: #{item.id} • <span className="text-[#45464d] dark:text-[#c6c6cd]">{item.category}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-metadata text-xs text-[#45464d] dark:text-[#c6c6cd] whitespace-nowrap">
                          {item.dateFiled}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(item.status)}
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <span className="text-xs font-label-caps uppercase text-[#0f172a] dark:text-[#bec6e0] group-hover:underline inline-flex items-center gap-1">
                            <span>Details</span>
                            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="px-6 py-3.5 border-t border-[#c6c6cd]/60 dark:border-[#45464d]/60 bg-[#f6f3f0]/60 dark:bg-[#131b2e]/60 text-center">
              <Link
                to="/history"
                className="font-label-caps text-xs uppercase tracking-wider text-[#0f172a] dark:text-[#dae2fd] hover:underline inline-flex items-center gap-1"
              >
                <span>View Complete Historical Registry & Audits</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Side Column: Announcements & Quick Resources (4 cols) */}
        <div className="lg:col-span-4 min-w-0 space-y-6">
          {/* Policy Notice Box */}
          <div className="bg-[#f0edea] dark:bg-[#1a233a] border-l-4 border-[#0f172a] dark:border-[#fbe09b] p-6 rounded-r-md shadow-xs">
            <span className="font-label-caps text-[10px] uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
              Administrative Bulletin
            </span>
            <h3 className="font-headline-lg text-lg font-bold text-[#0f172a] dark:text-[#dae2fd] mt-1 mb-2">
              Notice: Updated Academic Code
            </h3>
            <p className="font-body-md text-xs sm:text-sm text-[#45464d] dark:text-[#c6c6cd] mb-4 leading-relaxed">
              The university ombudsperson handbook regarding auxiliary fee advance notification and grade dispute review timelines was updated for the Fall term.
            </p>
            <button
              onClick={() => setShowPolicyNoticeModal(true)}
              className="font-label-caps text-xs uppercase tracking-wider text-[#0f172a] dark:text-[#fbe09b] flex items-center border-b border-current pb-0.5 inline-flex hover:opacity-80 transition-opacity"
            >
              <span>Read Institutional Directive</span>
              <span className="material-symbols-outlined text-[14px] ml-1">open_in_new</span>
            </button>
          </div>

          {/* Quick Resources Card */}
          <div className="border border-[#c6c6cd] dark:border-[#45464d] p-6 bg-[#ffffff] dark:bg-[#1e1f23] rounded-md shadow-xs">
            <h3 className="font-label-caps text-xs uppercase tracking-widest text-[#45464d] dark:text-[#7c839b] mb-4 pb-2 border-b border-[#c6c6cd]/50 dark:border-[#45464d]/50">
              Quick Resources
            </h3>
            <ul className="space-y-4">
              <li>
                <Link
                  to="/ai-assistant"
                  className="flex items-start space-x-3 group text-left"
                >
                  <span className="material-symbols-outlined text-[#76777d] group-hover:text-[#0f172a] dark:group-hover:text-[#dae2fd] transition-colors mt-0.5">
                    menu_book
                  </span>
                  <div>
                    <span className="font-body-md text-sm font-semibold text-[#0f172a] dark:text-[#dae2fd] group-hover:underline block">
                      Student Rights Handbook
                    </span>
                    <span className="font-metadata text-xs text-[#76777d]">
                      PDF Reference • Policy § 14-B & 08-C
                    </span>
                  </div>
                </Link>
              </li>

              <li>
                <button
                  type="button"
                  onClick={openConsultation}
                  className="w-full flex items-start space-x-3 group text-left"
                >
                  <span className="material-symbols-outlined text-[#76777d] group-hover:text-[#0f172a] dark:group-hover:text-[#dae2fd] transition-colors mt-0.5">
                    calendar_month
                  </span>
                  <div>
                    <span className="font-body-md text-sm font-semibold text-[#0f172a] dark:text-[#dae2fd] group-hover:underline block">
                      Schedule a Consultation
                    </span>
                    <span className="font-metadata text-xs text-[#76777d]">
                      Book 1-on-1 advisor or ombuds hearing
                    </span>
                  </div>
                </button>
              </li>

              <li>
                <Link
                  to="/ai-assistant"
                  className="flex items-start space-x-3 group text-left"
                >
                  <span className="material-symbols-outlined text-[#76777d] group-hover:text-[#0f172a] dark:group-hover:text-[#dae2fd] transition-colors mt-0.5">
                    forum
                  </span>
                  <div>
                    <span className="font-body-md text-sm font-semibold text-[#0f172a] dark:text-[#dae2fd] group-hover:underline block">
                      AI Rights Advisory Chat
                    </span>
                    <span className="font-metadata text-xs text-[#76777d]">
                      Instant answers on campus bylaws
                    </span>
                  </div>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Policy Modal */}
      {showPolicyNoticeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md shadow-2xl p-6 sm:p-8 relative">
            <button
              onClick={() => setShowPolicyNoticeModal(false)}
              className="absolute top-4 right-4 text-[#76777d] hover:text-[#0f172a] dark:hover:text-[#e2e2e5]"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>
            <span className="font-label-caps text-xs uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
              Official University Directive • Oct 15, 2024
            </span>
            <h2 className="font-headline-lg text-2xl font-bold text-[#0f172a] dark:text-[#dae2fd] mt-1 mb-4">
              Academic Code Amendment: Fee Transparency & Grade Dispute Timelines
            </h2>
            <div className="prose prose-sm dark:prose-invert max-h-80 overflow-y-auto space-y-3 text-xs sm:text-sm font-body-md text-[#45464d] dark:text-[#c6c6cd] pr-2">
              <p>
                <strong>Section 1: Auxiliary Fee Transparency</strong><br />
                Under the revised Bursar Governance Code § 14-B, no auxiliary departmental levy, computer laboratory surcharge, or course-specific materials assessment may be applied retroactively to a registered student's account without a mandatory minimum of 30 calendar days of prior written notification.
              </p>
              <p>
                <strong>Section 2: Expedited Grade Dispute Review</strong><br />
                Under Academic Charter Art. 8, faculty course coordinators must acknowledge student rubric clarification inquiries within 5 business days. Should discrepancies remain unresolved, scholars retain the right to petition the Department Chair for an independent double-blind rubric evaluation.
              </p>
              <p>
                <strong>Section 3: Anti-Retaliation Immunity</strong><br />
                Scholars exercising their statutory grievance rights are protected under Whistleblower Code § 1.5 against academic evaluation bias, fellowship disqualification, or institutional harassment.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#c6c6cd]/50 flex justify-end">
              <button
                onClick={() => setShowPolicyNoticeModal(false)}
                className="px-5 py-2 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] font-label-caps text-xs uppercase tracking-wider rounded hover:opacity-90"
              >
                Acknowledge Directive
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
