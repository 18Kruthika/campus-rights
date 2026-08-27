import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const AdminDashboard = () => {
  const { complaints, adminMetrics, updateComplaintStatus, user } = useCampusStore();
  const navigate = useNavigate();

  const [triageFilter, setTriageFilter] = useState('ALL');
  const [selectedCaseForAction, setSelectedCaseForAction] = useState(null);
  const [officerNote, setOfficerNote] = useState('');
  const [actionStatus, setActionStatus] = useState('COMMITTEE_REVIEW');
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const filteredCases = complaints.filter(c => {
    if (triageFilter === 'ALL') return true;
    return c.status === triageFilter;
  });

  const handleExecuteTriage = (e) => {
    e.preventDefault();
    if (!selectedCaseForAction) return;

    const labels = {
      'UNDER_REVIEW': 'Under Review',
      'ACTION_REQUIRED': 'Action Required',
      'COMMITTEE_REVIEW': 'Committee Review',
      'RESOLVED': 'Resolved'
    };

    updateComplaintStatus(
      selectedCaseForAction.id,
      actionStatus,
      labels[actionStatus],
      officerNote || "Administrative review action logged."
    );

    setSelectedCaseForAction(null);
    setOfficerNote('');
  };

  const handleExportComplianceReport = () => {
    setDownloadSuccess(true);
    setTimeout(() => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
        generatedAt: new Date().toISOString(),
        institution: "University Academic Rights & Ombudsperson Registry",
        metrics: adminMetrics,
        activeCases: complaints
      }, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `Institutional_Compliance_Audit_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      setDownloadSuccess(false);
    }, 600);
  };

  return (
    <div className="py-6 space-y-8 w-full min-w-0 animate-in fade-in duration-300">
      {/* Executive Header Banner */}
      <div className="p-6 sm:p-8 bg-[#131b2e] text-[#dae2fd] rounded-md border border-[#c6c6cd]/20 shadow-md relative overflow-hidden w-full min-w-0">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[radial-gradient(circle_at_top_right,rgba(251,224,155,0.15),transparent_70%)] pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <span className="material-symbols-outlined text-[#fbe09b] text-[20px]">
                shield
              </span>
              <span className="font-label-caps text-xs uppercase tracking-widest text-[#fbe09b]">
                Executive Administrative Console
              </span>
            </div>
            <h1 className="font-display-lg text-2xl sm:text-3xl md:text-4xl text-[#ffffff] font-bold leading-tight">
              Institutional Overview
            </h1>
            <p className="font-body-md text-xs sm:text-sm text-[#bec6e0] mt-1 max-w-2xl leading-relaxed">
              Executive summary of active compliance, behavioral reports, and academic integrity cases requiring administrative oversight and committee review.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={handleExportComplianceReport}
              disabled={downloadSuccess}
              className="px-4 py-2 bg-[#fbe09b] text-[#241a00] font-label-caps text-xs uppercase tracking-wider rounded hover:bg-[#dec482] transition-colors flex items-center gap-1.5 shadow-xs font-bold"
            >
              <span className="material-symbols-outlined text-[16px]">file_download</span>
              <span>{downloadSuccess ? 'Compiling Audit...' : 'Export Audit Report'}</span>
            </button>
            <Link
              to="/report"
              className="px-4 py-2 bg-[#ffffff]/10 border border-[#dae2fd]/30 text-[#ffffff] font-label-caps text-xs uppercase tracking-wider rounded hover:bg-[#ffffff]/20 transition-colors flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Direct Intake</span>
            </Link>
          </div>
        </div>
      </div>

      {/* High-Level Metrics Grid (4 cards) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 w-full min-w-0">
        {/* Metric 1 */}
        <div className="bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] p-5 rounded-md shadow-xs flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#7c839b]">
              Total Active Cases
            </span>
            <span className="material-symbols-outlined text-[#6f5c24] dark:text-[#fbe09b]">
              folder_open
            </span>
          </div>
          <div>
            <div className="font-headline-xl text-3xl font-bold text-[#0f172a] dark:text-[#dae2fd]">
              {adminMetrics.totalOpenCases}
            </div>
            <div className="font-metadata text-[11px] text-[#ba1a1a] mt-0.5 flex items-center">
              <span className="material-symbols-outlined text-[14px] mr-0.5">arrow_upward</span>
              +12% vs prior cycle
            </div>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] p-5 rounded-md shadow-xs flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#7c839b]">
              Hearings Pending
            </span>
            <span className="material-symbols-outlined text-[#6f5c24] dark:text-[#fbe09b]">
              gavel
            </span>
          </div>
          <div>
            <div className="font-headline-xl text-3xl font-bold text-[#0f172a] dark:text-[#dae2fd]">
              {adminMetrics.committeePending}
            </div>
            <div className="font-metadata text-[11px] text-[#6f5c24] dark:text-[#fbe09b] mt-0.5">
              3 scheduled this week
            </div>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] p-5 rounded-md shadow-xs flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#7c839b]">
              Avg Resolution Time
            </span>
            <span className="material-symbols-outlined text-[#6f5c24] dark:text-[#fbe09b]">
              timelapse
            </span>
          </div>
          <div>
            <div className="font-headline-xl text-3xl font-bold text-[#0f172a] dark:text-[#dae2fd]">
              {adminMetrics.avgResolutionDays} <span className="text-base font-normal">Days</span>
            </div>
            <div className="font-metadata text-[11px] text-[#6f5c24] dark:text-[#fbe09b] mt-0.5">
              98.4% within SLA
            </div>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] p-5 rounded-md shadow-xs flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#7c839b]">
              Appeals Filed
            </span>
            <span className="material-symbols-outlined text-[#6f5c24] dark:text-[#fbe09b]">
              balance
            </span>
          </div>
          <div>
            <div className="font-headline-xl text-3xl font-bold text-[#0f172a] dark:text-[#dae2fd]">
              {adminMetrics.appealsFiled}
            </div>
            <div className="font-metadata text-[11px] text-[#76777d] mt-0.5">
              Under Dean Review
            </div>
          </div>
        </div>
      </section>

      {/* Triage Queue & Category Breakdown (12 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full min-w-0">
        {/* Main Triage Table (8 cols) */}
        <div className="lg:col-span-8 min-w-0 bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md shadow-xs overflow-hidden">
          <div className="p-5 border-b border-[#c6c6cd]/60 dark:border-[#45464d]/60 flex flex-wrap justify-between items-center gap-3">
            <div>
              <h2 className="font-headline-lg text-lg sm:text-xl font-bold text-[#0f172a] dark:text-[#dae2fd]">
                Case Triage & Hearing Docket
              </h2>
              <p className="font-metadata text-xs text-[#45464d] dark:text-[#c6c6cd]">
                Active cases awaiting ombudsperson action or status transition
              </p>
            </div>

            {/* Status Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 font-label-caps text-xs">
              {['ALL', 'UNDER_REVIEW', 'ACTION_REQUIRED', 'COMMITTEE_REVIEW', 'RESOLVED'].map(st => (
                <button
                  key={st}
                  onClick={() => setTriageFilter(st)}
                  className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap ${
                    triageFilter === st
                      ? 'bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] font-bold'
                      : 'bg-[#f0edea] dark:bg-[#131b2e] text-[#45464d] dark:text-[#c6c6cd] hover:bg-[#eae8e5]'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto w-full min-w-0">
            <table className="w-full text-left border-collapse min-w-[550px]">
              <thead>
                <tr className="bg-[#f6f3f0] dark:bg-[#131b2e] border-b border-[#c6c6cd]/60 dark:border-[#45464d]/60 font-label-caps text-[11px] uppercase tracking-wider text-[#45464d] dark:text-[#7c839b]">
                  <th className="px-6 py-3.5">Ref ID & Title</th>
                  <th className="px-6 py-3.5">Assigned Officer</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Triage Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c6c6cd]/40 dark:divide-[#45464d]/40 text-xs sm:text-sm font-body-md">
                {filteredCases.map((item) => (
                  <tr key={item.id} className="hover:bg-[#f6f3f0]/80 dark:hover:bg-[#292a2e]/60 transition-colors">
                    <td className="px-6 py-4">
                      <Link
                        to={`/complaints/${item.id}`}
                        className="font-semibold text-[#0f172a] dark:text-[#dae2fd] hover:underline block line-clamp-1"
                      >
                        {item.title}
                      </Link>
                      <span className="font-metadata text-[11px] text-[#76777d] font-mono">
                        #{item.id} • {item.department}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-metadata text-xs text-[#45464d] dark:text-[#c6c6cd] whitespace-nowrap">
                      {item.assignedOfficer}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-block px-2.5 py-0.5 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] text-[10px] font-label-caps uppercase rounded">
                        {item.statusLabel}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => {
                          setSelectedCaseForAction(item);
                          setActionStatus(item.status);
                        }}
                        className="px-3 py-1.5 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] rounded text-xs font-label-caps uppercase hover:opacity-90 transition-opacity"
                      >
                        Triage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Category Breakdown & Compliance Analytics (4 cols) */}
        <div className="lg:col-span-4 min-w-0 space-y-6">
          <div className="bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md p-6 shadow-xs space-y-4">
            <h3 className="font-headline-lg text-lg font-bold text-[#0f172a] dark:text-[#dae2fd] pb-2 border-b border-[#c6c6cd]/50">
              Grievance Distribution
            </h3>

            <div className="space-y-4">
              {adminMetrics.breakdownByCategory.map((cat, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-metadata">
                    <span className="text-[#0f172a] dark:text-[#dae2fd] font-medium">{cat.name}</span>
                    <span className="text-[#76777d]">{cat.count} cases ({cat.percentage}%)</span>
                  </div>
                  <div className="w-full h-2 bg-[#f0edea] dark:bg-[#131b2e] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0f172a] dark:bg-[#fbe09b] rounded-full"
                      style={{ width: `${cat.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Legal Precedent Search */}
          <div className="bg-[#f0edea] dark:bg-[#1a233a] border border-[#c6c6cd] dark:border-[#45464d] rounded-md p-6 space-y-3">
            <span className="font-label-caps text-[10px] uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
              Administrative Toolkit
            </span>
            <h4 className="font-headline-lg text-base font-bold text-[#0f172a] dark:text-[#dae2fd]">
              Legal Precedent & Clause Query
            </h4>
            <p className="font-body-md text-xs text-[#45464d] dark:text-[#c6c6cd] leading-relaxed">
              Query prior ombudsperson rulings on fee adjustments, grade arbitration, or whistleblower confidentiality.
            </p>
            <Link
              to="/ai-assistant"
              className="inline-block px-4 py-2 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] text-xs font-label-caps uppercase tracking-wider rounded hover:opacity-90"
            >
              Launch Legal AI Engine →
            </Link>
          </div>
        </div>
      </div>

      {/* Triage Action Modal */}
      {selectedCaseForAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md shadow-2xl p-6 sm:p-8 relative">
            <button
              onClick={() => setSelectedCaseForAction(null)}
              className="absolute top-4 right-4 text-[#76777d]"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>

            <span className="font-label-caps text-xs uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
              Tribunal Action
            </span>
            <h3 className="font-headline-lg text-2xl font-bold text-[#0f172a] dark:text-[#dae2fd] mt-1 mb-2">
              Triage Case #{selectedCaseForAction.id}
            </h3>
            <p className="font-body-md text-xs text-[#45464d] dark:text-[#c6c6cd] mb-4">
              {selectedCaseForAction.title}
            </p>

            <form onSubmit={handleExecuteTriage} className="space-y-4">
              <div>
                <label className="block font-label-caps text-xs uppercase text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  Transition Status
                </label>
                <select
                  value={actionStatus}
                  onChange={(e) => setActionStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                >
                  <option value="UNDER_REVIEW">Under Review (Intake Audit)</option>
                  <option value="ACTION_REQUIRED">Action Required (Request Evidence)</option>
                  <option value="COMMITTEE_REVIEW">Committee Review (Schedule Hearing)</option>
                  <option value="RESOLVED">Resolved (Issue Formal Finding)</option>
                </select>
              </div>

              <div>
                <label className="block font-label-caps text-xs uppercase text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  Official Administrative Finding / Direction
                </label>
                <textarea
                  rows="4"
                  required
                  value={officerNote}
                  onChange={(e) => setOfficerNote(e.target.value)}
                  placeholder="State the rationale for status modification and next instructions for the student or department..."
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                ></textarea>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedCaseForAction(null)}
                  className="px-4 py-2 text-xs font-label-caps text-[#76777d]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] font-label-caps text-xs uppercase tracking-wider rounded hover:opacity-90"
                >
                  Execute Triage Directive
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
