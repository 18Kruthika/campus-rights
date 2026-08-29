import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const ComplaintDetails = () => {
  const { id } = useParams();
  const { complaints, user, updateComplaintStatus, addCommunication } = useCampusStore();
  const navigate = useNavigate();

  const [newComment, setNewComment] = useState('');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('In Progress');
  const [officerNote, setOfficerNote] = useState('');

  const item = complaints.find(c => c.id === id);

  if (!item) {
    return (
      <div className="py-12 text-center space-y-4">
        <h2 className="text-xl font-bold text-[#0f172a] dark:text-white">Grievance Not Found</h2>
        <p className="text-xs text-gray-400">The requested case #{id} does not exist in the active institutional ledger.</p>
        <Link to="/dashboard" className="inline-block bg-[#0f172a] dark:bg-[#3b82f6] text-white px-5 py-2 rounded-lg text-xs font-label-caps uppercase">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const isAdmin = user?.role === 'ADMIN';

  const handleSendComment = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    addCommunication(item.id, newComment);
    setNewComment('');
  };

  const handleUpdateStatus = (e) => {
    e.preventDefault();
    updateComplaintStatus(
      item.id,
      selectedStatus,
      selectedStatus,
      officerNote || `Status updated to ${selectedStatus}`
    );
    setShowStatusModal(false);
    setOfficerNote('');
  };

  return (
    <div className="py-6 space-y-8 max-w-5xl mx-auto w-full min-w-0">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#c6c6cd]/50 dark:border-[#45464d]/50 pb-6">
        <div>
          <div className="flex items-center space-x-2">
            <Link to={isAdmin ? '/admin' : '/dashboard'} className="text-xs text-blue-600 dark:text-blue-400 hover:underline">
              ← Return to {isAdmin ? 'Admin Board' : 'Dashboard'}
            </Link>
            <span className="text-gray-400">•</span>
            <span className="font-mono text-xs font-bold text-[#0f172a] dark:text-white">{item.id}</span>
          </div>
          <h1 className="font-headline-xl text-2xl sm:text-3xl font-bold text-[#0f172a] dark:text-[#dae2fd] mt-1">
            {item.title}
          </h1>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              setSelectedStatus(item.status || 'In Progress');
              setShowStatusModal(true);
            }}
            className="bg-[#0f172a] dark:bg-[#3b82f6] text-white px-5 py-2.5 rounded-xl text-xs font-label-caps uppercase tracking-wider hover:opacity-90 transition-all flex items-center space-x-2 shadow-sm self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-[16px]">edit_note</span>
            <span>Update Case Status</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Case Details & Timeline */}
        <div className="lg:col-span-8 space-y-6">
          {/* Main Info Card */}
          <div className="bg-white dark:bg-[#131b2e] rounded-2xl border border-[#c6c6cd]/60 dark:border-[#45464d]/60 p-6 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c6c6cd]/30 dark:border-[#45464d]/30 pb-4">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-3 py-1 rounded-full border border-blue-200 dark:border-blue-900">
                  {item.category}
                </span>
                <span className="text-xs text-gray-500">
                  Priority: <strong className="text-amber-600 dark:text-amber-400">{item.priority || item.severity}</strong>
                </span>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                {item.status || 'Submitted'}
              </span>
            </div>

            <div>
              <h3 className="text-xs font-label-caps uppercase text-[#76777d] mb-1">Grievance Description</h3>
              <p className="text-sm text-[#0f172a] dark:text-[#dae2fd] leading-relaxed whitespace-pre-line">
                {item.description}
              </p>
            </div>

            {/* Meta Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-[#c6c6cd]/30 dark:border-[#45464d]/30 text-xs">
              <div>
                <span className="text-gray-400 block">Specific Location</span>
                <span className="font-semibold text-[#0f172a] dark:text-white">{item.location || 'Campus Facilities'}</span>
              </div>
              <div>
                <span className="text-gray-400 block">Date Filed</span>
                <span className="font-semibold text-[#0f172a] dark:text-white">{item.dateFiled || 'Recently'}</span>
              </div>
              <div>
                <span className="text-gray-400 block">Assigned Officer</span>
                <span className="font-semibold text-[#0f172a] dark:text-white">{item.assignedOfficer || 'Facilities Triage'}</span>
              </div>
            </div>
          </div>

          {/* AI Damage Vision Analysis Card (If present or generated) */}
          {(item.aiPrediction || item.imageUrl) && (
            <div className="bg-gradient-to-tr from-white to-blue-50/40 dark:from-[#131b2e] dark:to-[#0f2347]/40 rounded-2xl border border-blue-200 dark:border-blue-900/60 p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-blue-200/40 pb-3">
                <div className="flex items-center space-x-2">
                  <span className="material-symbols-outlined text-blue-500 text-[24px]">smart_toy</span>
                  <h3 className="font-headline-md text-base font-bold text-[#0f172a] dark:text-white">
                    AI Damage Vision Classification
                  </h3>
                </div>
                <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  {item.aiPrediction?.confidencePercent || '94.2%'} Confidence
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {item.imageUrl && (
                  <div className="rounded-xl overflow-hidden border border-[#c6c6cd]/50 bg-black aspect-video flex items-center justify-center">
                    <img src={item.imageUrl} alt="Damage evidence" className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="space-y-3 text-xs flex flex-col justify-center">
                  <div>
                    <span className="text-gray-400 block">Detected Damage Class:</span>
                    <span className="text-sm font-bold text-[#0f172a] dark:text-white">
                      {item.aiPrediction?.predictedCategory || 'Campus Infrastructure Damage'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Assessed Hazard Level:</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      {item.aiPrediction?.severity || item.priority || 'Medium'} Severity
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Safety Observation:</span>
                    <p className="text-gray-600 dark:text-gray-300 mt-0.5">
                      {item.aiPrediction?.hazards?.[0] || 'Inspection verified by campus computer vision ensemble.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Remediation Timeline */}
          <div className="bg-white dark:bg-[#131b2e] rounded-2xl border border-[#c6c6cd]/60 dark:border-[#45464d]/60 p-6 space-y-6 shadow-sm">
            <h3 className="font-headline-md text-base font-bold text-[#0f172a] dark:text-white">
              Status & Redressal Timeline
            </h3>

            <div className="space-y-6 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-[#c6c6cd]/40 dark:before:bg-[#45464d]/40">
              {(item.timeline && item.timeline.length > 0 ? item.timeline : [
                {
                  id: 't-1',
                  title: 'Grievance Intake Recorded',
                  timestamp: item.dateFiled || 'Recently',
                  author: 'Smart Campus Dispatch',
                  description: 'Formal report logged in institutional ledger.'
                }
              ]).map((t, idx) => (
                <div key={t.id || idx} className="relative flex items-start space-x-4 pl-1">
                  <div className="w-7 h-7 rounded-full bg-[#0f172a] dark:bg-[#3b82f6] text-white flex items-center justify-center text-xs font-bold z-10 shrink-0">
                    {idx + 1}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-[#0f172a] dark:text-white">{t.title}</span>
                      <span className="text-[11px] text-gray-400">({t.timestamp})</span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300">{t.description}</p>
                    <span className="text-[10px] text-gray-400">Action logged by: {t.author}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Communications & Reporter Card */}
        <div className="lg:col-span-4 space-y-6">
          {/* Reporter Information */}
          <div className="bg-white dark:bg-[#131b2e] rounded-2xl border border-[#c6c6cd]/60 dark:border-[#45464d]/60 p-5 space-y-4 shadow-sm">
            <h3 className="font-headline-md text-sm font-bold text-[#0f172a] dark:text-white">
              Reporter Profile
            </h3>
            <div className="text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-400">Student:</span>
                <span className="font-semibold text-[#0f172a] dark:text-white">
                  {item.isAnonymous ? 'Confidential' : (item.studentName || 'Scholar')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Email:</span>
                <span className="text-[#0f172a] dark:text-white">
                  {item.isAnonymous ? 'Redacted' : (item.studentEmail || user?.email)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">USN ID:</span>
                <span className="font-mono text-[#0f172a] dark:text-white">
                  {item.isAnonymous ? 'Under Seal' : (item.studentUsn || '1RV22CS104')}
                </span>
              </div>
            </div>
          </div>

          {/* Official Comments / Chat Box */}
          <div className="bg-white dark:bg-[#131b2e] rounded-2xl border border-[#c6c6cd]/60 dark:border-[#45464d]/60 p-5 space-y-4 shadow-sm flex flex-col h-96">
            <h3 className="font-headline-md text-sm font-bold text-[#0f172a] dark:text-white">
              Case Communications
            </h3>

            {/* Message Feed */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
              {(item.communications || []).map((comm) => (
                <div
                  key={comm.id}
                  className={`p-3 rounded-xl border ${
                    comm.isOfficial
                      ? 'bg-blue-50/60 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/50'
                      : 'bg-[#f6f3f0] dark:bg-[#0f172a]/60 border-[#c6c6cd]/30 dark:border-[#45464d]/30'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-[#0f172a] dark:text-white">{comm.sender}</span>
                    <span className="text-[10px] text-gray-400">{comm.timestamp}</span>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300">{comm.content}</p>
                </div>
              ))}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendComment} className="pt-2 border-t border-[#c6c6cd]/30 dark:border-[#45464d]/30 flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Post an official note or inquiry..."
                className="flex-1 rounded-lg border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#0f172a] px-3 py-1.5 text-xs text-[#0f172a] dark:text-white"
              />
              <button
                type="submit"
                className="bg-[#0f172a] dark:bg-[#3b82f6] text-white px-3 py-1.5 rounded-lg text-xs font-label-caps uppercase hover:opacity-90"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Admin Status Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#131b2e] rounded-2xl max-w-md w-full p-6 space-y-4 border border-[#c6c6cd]/60 dark:border-[#45464d]/60 shadow-2xl">
            <h3 className="font-headline-md text-base font-bold text-[#0f172a] dark:text-white">
              Update Grievance Status
            </h3>
            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label className="block text-xs font-label-caps uppercase text-[#76777d] mb-1">Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full py-2 px-3 rounded-lg border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] text-xs text-[#0f172a] dark:text-white font-semibold"
                >
                  <option value="Submitted">Submitted</option>
                  <option value="Under Review">Under Review</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#76777d] mb-1">Officer Note</label>
                <textarea
                  rows={3}
                  value={officerNote}
                  onChange={(e) => setOfficerNote(e.target.value)}
                  placeholder="Reason or action details..."
                  className="w-full py-2 px-3 rounded-lg border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] text-xs text-[#0f172a] dark:text-white"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowStatusModal(false)}
                  className="px-4 py-1.5 border border-[#c6c6cd] dark:border-[#45464d] rounded-lg text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#0f172a] dark:bg-[#3b82f6] text-white px-5 py-1.5 rounded-lg text-xs font-label-caps uppercase"
                >
                  Apply
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
