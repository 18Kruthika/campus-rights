import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const ComplaintDetails = () => {
  const { id } = useParams();
  const { complaints, addCommunication, updateComplaintStatus, user } = useCampusStore();
  const navigate = useNavigate();

  const [newComment, setNewComment] = useState('');
  const [selectedDocPreview, setSelectedDocPreview] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatusSelection, setNewStatusSelection] = useState('COMMITTEE_REVIEW');
  const [officerNote, setOfficerNote] = useState('');

  // Find complaint by id or fallback to first
  const complaint = complaints.find(c => c.id === id) || complaints[0];

  if (!complaint) {
    return (
      <div className="py-12 text-center space-y-4">
        <h2 className="font-headline-lg text-2xl text-[#ba1a1a]">Grievance Record Not Found</h2>
        <p className="font-body-md text-sm text-[#45464d]">
          The case reference specified does not exist in the institutional registry.
        </p>
        <Link
          to="/dashboard"
          className="inline-block px-4 py-2 bg-[#0f172a] text-[#ffffff] text-xs font-label-caps uppercase rounded"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    addCommunication(complaint.id, newComment);
    setNewComment('');
  };

  const handleUpdateStatus = (e) => {
    e.preventDefault();
    const statusLabels = {
      'UNDER_REVIEW': 'Under Review',
      'ACTION_REQUIRED': 'Action Required',
      'COMMITTEE_REVIEW': 'Committee Review',
      'RESOLVED': 'Resolved'
    };
    updateComplaintStatus(complaint.id, newStatusSelection, statusLabels[newStatusSelection], officerNote);
    setShowStatusModal(false);
    setOfficerNote('');
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'RESOLVED':
        return (
          <span className="inline-flex items-center px-3 py-1 bg-[#d8e3fb]/60 dark:bg-[#111c2d] text-[#131b2e] dark:text-[#bec6e0] font-label-caps text-xs font-semibold rounded border border-[#bec6e0]/60 whitespace-nowrap">
            🟢 Resolved
          </span>
        );
      case 'ACTION_REQUIRED':
        return (
          <span className="inline-flex items-center px-3 py-1 bg-[#ffdad6] dark:bg-[#ba1a1a]/20 text-[#ba1a1a] dark:text-[#ffdad6] font-label-caps text-xs font-semibold rounded border border-[#ba1a1a]/40 whitespace-nowrap">
            🔴 Action Required
          </span>
        );
      case 'COMMITTEE_REVIEW':
        return (
          <span className="inline-flex items-center px-3 py-1 bg-[#fbe09b]/60 dark:bg-[#6f5c24]/40 text-[#6f5c24] dark:text-[#fbe09b] font-label-caps text-xs font-semibold rounded border border-[#6f5c24]/40 whitespace-nowrap">
            🟣 Committee Review
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 bg-[#f8dd98]/50 dark:bg-[#6f5c24]/30 text-[#746128] dark:text-[#fbe09b] font-label-caps text-xs font-semibold rounded border border-[#f8dd98] whitespace-nowrap">
            🟠 Under Review
          </span>
        );
    }
  };

  return (
    <div className="py-6 space-y-8 w-full min-w-0 animate-in fade-in duration-300">
      {/* Header Section */}
      <div className="border-b border-[#c6c6cd]/60 dark:border-[#45464d]/60 pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="min-w-0 flex-1">
          {/* Breadcrumb & Case Ref */}
          <div className="flex items-center gap-3 mb-3">
            <Link
              to="/dashboard"
              className="flex items-center gap-1 text-[#45464d] dark:text-[#bec6e0] hover:text-[#0f172a] dark:hover:text-[#dae2fd] transition-colors text-xs font-metadata"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span>Back to Complaints</span>
            </Link>
            <span className="w-1 h-1 rounded-full bg-[#c6c6cd]"></span>
            <span className="text-xs font-label-caps text-[#6f5c24] dark:text-[#fbe09b] tracking-wider uppercase">
              Case Ref: #{complaint.id}
            </span>
          </div>

          <h1 className="font-display-lg text-2xl sm:text-3xl md:text-4xl text-[#0f172a] dark:text-[#dae2fd] mb-2 leading-tight break-words">
            {complaint.title}
          </h1>
          <p className="font-body-lg text-sm sm:text-base text-[#45464d] dark:text-[#c6c6cd] max-w-3xl leading-relaxed break-words">
            {complaint.description}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {user.role === 'ADMIN' && (
            <button
              onClick={() => setShowStatusModal(true)}
              className="px-4 py-2.5 bg-[#f0edea] dark:bg-[#1e293b] border border-[#c6c6cd] text-[#0f172a] dark:text-[#dae2fd] rounded font-label-caps text-xs uppercase tracking-wider hover:bg-[#eae8e5] flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">edit_note</span>
              <span>Update Status</span>
            </button>
          )}

          <Link
            to={`/ai-assistant?prompt=${encodeURIComponent(`Review case #${complaint.id} regarding "${complaint.title}". What procedural rights apply under ${complaint.policyCode}?`)}`}
            className="px-5 py-2.5 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] rounded font-label-caps text-xs uppercase tracking-wider hover:opacity-90 flex items-center gap-2 shadow-xs transition-opacity"
          >
            <span className="material-symbols-outlined text-[18px]">smart_toy</span>
            <span>Consult AI on this Case</span>
          </Link>
        </div>
      </div>

      {/* 12-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full min-w-0">
        {/* Left / Metadata Sidebar (4 cols) */}
        <aside className="lg:col-span-4 min-w-0 space-y-6">
          {/* Status & Oversight Card */}
          <div className="bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md p-6 shadow-xs space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-[#c6c6cd]/50 dark:border-[#45464d]/50">
              <span className="font-label-caps text-xs uppercase tracking-widest text-[#45464d] dark:text-[#7c839b]">
                Current Status
              </span>
              {getStatusBadge(complaint.status)}
            </div>

            <div className="space-y-3 text-xs font-metadata">
              <div>
                <span className="text-[#76777d] block">Assigned Officer</span>
                <span className="font-semibold text-[#0f172a] dark:text-[#dae2fd] block mt-0.5">
                  {complaint.assignedOfficer}
                </span>
              </div>

              <div>
                <span className="text-[#76777d] block">Responsible Department</span>
                <span className="font-semibold text-[#0f172a] dark:text-[#dae2fd] block mt-0.5">
                  {complaint.department}
                </span>
              </div>

              <div>
                <span className="text-[#76777d] block">Governing Policy</span>
                <span className="font-semibold text-[#6f5c24] dark:text-[#fbe09b] block mt-0.5">
                  {complaint.policyCode}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#c6c6cd]/40">
                <div>
                  <span className="text-[#76777d] block">Date Filed</span>
                  <span className="text-[#0f172a] dark:text-[#dae2fd] font-medium">{complaint.dateFiled}</span>
                </div>
                <div>
                  <span className="text-[#76777d] block">Confidentiality</span>
                  <span className="text-[#0f172a] dark:text-[#dae2fd] font-medium">
                    {complaint.isConfidential ? "Confidential" : "Standard"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Involved Parties */}
          <div className="bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md p-6 shadow-xs space-y-3">
            <h3 className="font-label-caps text-xs uppercase tracking-widest text-[#45464d] dark:text-[#7c839b] pb-2 border-b border-[#c6c6cd]/50">
              Involved Parties & Respondents
            </h3>
            <ul className="space-y-2.5 text-xs font-metadata">
              {complaint.involvedParties.map((p, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="material-symbols-outlined text-[16px] text-[#6f5c24] mt-0.5">
                    person
                  </span>
                  <div>
                    <span className="font-semibold text-[#0f172a] dark:text-[#dae2fd] block">
                      {p.name}
                    </span>
                    <span className="text-[#76777d]">{p.role}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Attached Documents */}
          <div className="bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md p-6 shadow-xs space-y-3">
            <h3 className="font-label-caps text-xs uppercase tracking-widest text-[#45464d] dark:text-[#7c839b] pb-2 border-b border-[#c6c6cd]/50">
              Evidence Attachments ({complaint.documents.length})
            </h3>
            {complaint.documents.length === 0 ? (
              <p className="text-xs text-[#76777d]">No external attachments uploaded.</p>
            ) : (
              <ul className="space-y-2">
                {complaint.documents.map((doc) => (
                  <li
                    key={doc.id}
                    onClick={() => setSelectedDocPreview(doc)}
                    className="flex items-center justify-between p-2.5 bg-[#f6f3f0] dark:bg-[#131b2e] border border-[#c6c6cd]/60 rounded text-xs cursor-pointer hover:bg-[#eae8e5] dark:hover:bg-[#292a2e] transition-colors"
                  >
                    <div className="flex items-center space-x-2 truncate">
                      <span className="material-symbols-outlined text-[18px] text-[#6f5c24]">
                        description
                      </span>
                      <span className="font-medium text-[#0f172a] dark:text-[#dae2fd] truncate">
                        {doc.name}
                      </span>
                    </div>
                    <span className="material-symbols-outlined text-[16px] text-[#76777d] shrink-0">
                      visibility
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        {/* Right / Center Area: Timeline & Communications (8 cols) */}
        <section className="lg:col-span-8 min-w-0 space-y-8">
          {/* Procedural Timeline & Audit Trail */}
          <div className="bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md p-6 sm:p-8 shadow-xs">
            <div className="flex justify-between items-center mb-6 pb-2 border-b border-[#c6c6cd]/50">
              <h2 className="font-headline-lg text-lg sm:text-xl font-bold text-[#0f172a] dark:text-[#dae2fd]">
                Procedural Audit & Progression
              </h2>
              <span className="font-metadata text-xs text-[#76777d]">
                Updated: {complaint.lastUpdated}
              </span>
            </div>

            <ol className="relative border-l border-[#c6c6cd] dark:border-[#45464d] ml-3 space-y-6">
              {complaint.timeline.map((step) => {
                const isCompleted = step.status === 'COMPLETED';
                const isInProgress = step.status === 'IN_PROGRESS';

                return (
                  <li key={step.id} className="mb-6 ml-6">
                    <span
                      className={`absolute -left-3 flex items-center justify-center w-6 h-6 rounded-full ring-4 ring-[#ffffff] dark:ring-[#1e1f23] ${
                        isCompleted
                          ? 'bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e]'
                          : isInProgress
                          ? 'bg-[#f8dd98] text-[#746128]'
                          : 'bg-[#f0edea] dark:bg-[#292a2e] text-[#76777d]'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {isCompleted ? 'check' : isInProgress ? 'pending' : 'schedule'}
                      </span>
                    </span>
                    <div className="p-4 bg-[#fcf9f6] dark:bg-[#131b2e] border border-[#c6c6cd]/60 dark:border-[#45464d]/60 rounded-md">
                      <div className="flex flex-wrap justify-between items-baseline gap-2 mb-1">
                        <h3 className="font-headline-lg text-base font-bold text-[#0f172a] dark:text-[#dae2fd]">
                          {step.title}
                        </h3>
                        <time className="font-metadata text-[11px] text-[#76777d]">
                          {step.timestamp}
                        </time>
                      </div>
                      <p className="font-metadata text-xs text-[#6f5c24] dark:text-[#fbe09b] mb-1.5 font-semibold">
                        Authorized: {step.author}
                      </p>
                      <p className="font-body-md text-xs sm:text-sm text-[#45464d] dark:text-[#c6c6cd] leading-relaxed break-words">
                        {step.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Official Communication & Message Thread */}
          <div className="bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md p-6 sm:p-8 shadow-xs space-y-6">
            <div className="border-b border-[#c6c6cd]/50 pb-3">
              <h2 className="font-headline-lg text-lg sm:text-xl font-bold text-[#0f172a] dark:text-[#dae2fd]">
                Case Correspondence & Communications
              </h2>
              <p className="font-metadata text-xs text-[#45464d] dark:text-[#c6c6cd]">
                Official exchange between the complainant and the ombudsperson tribunal
              </p>
            </div>

            {/* Message List */}
            <div className="space-y-4">
              {complaint.communications.length === 0 ? (
                <p className="text-xs font-metadata text-[#76777d] py-4 text-center">
                  No correspondence records logged yet. Use the message dispatch below to transmit inquiries to the investigator.
                </p>
              ) : (
                complaint.communications.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-4 rounded-md border ${
                      msg.isOfficial
                        ? 'bg-[#f0edea] dark:bg-[#1a233a] border-[#c6c6cd] dark:border-[#45464d]'
                        : 'bg-[#fcf9f6] dark:bg-[#131b2e] border-[#c6c6cd]/60 dark:border-[#45464d]/60 ml-2 sm:ml-8'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-label-caps text-xs font-bold text-[#0f172a] dark:text-[#dae2fd]">
                        {msg.sender} <span className="text-[10px] text-[#76777d]">({msg.role})</span>
                      </span>
                      <span className="font-metadata text-[11px] text-[#76777d]">
                        {msg.timestamp}
                      </span>
                    </div>
                    <p className="font-body-md text-xs sm:text-sm text-[#45464d] dark:text-[#c6c6cd] leading-relaxed mt-1 break-words">
                      {msg.content}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Send Reply Form */}
            <form onSubmit={handleSendMessage} className="pt-4 border-t border-[#c6c6cd]/50 space-y-3">
              <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd]">
                Transmit Formal Update or Query
              </label>
              <textarea
                rows="3"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Provide additional evidence references or respond to the ombuds inquiry..."
                className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
              ></textarea>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] text-xs font-label-caps uppercase tracking-wider rounded hover:opacity-90 flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">send</span>
                  <span>Transmit Response</span>
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>

      {/* Document Preview Modal */}
      {selectedDocPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md shadow-2xl p-6 sm:p-8 relative">
            <button
              onClick={() => setSelectedDocPreview(null)}
              className="absolute top-4 right-4 text-[#76777d] hover:text-[#0f172a]"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>
            <span className="font-label-caps text-xs uppercase text-[#6f5c24] dark:text-[#fbe09b]">
              Evidence Viewer
            </span>
            <h3 className="font-headline-lg text-xl font-bold text-[#0f172a] dark:text-[#dae2fd] mt-1 mb-4">
              {selectedDocPreview.name}
            </h3>

            <div className="p-6 bg-[#fcf9f6] dark:bg-[#131b2e] border border-[#c6c6cd] rounded font-mono text-xs text-[#1c1c1a] dark:text-[#e2e2e5] max-h-72 overflow-y-auto space-y-2">
              <p className="font-bold border-b pb-1">INSTITUTIONAL RECORD ATTACHMENT</p>
              <p>Document ID: {selectedDocPreview.id}</p>
              <p>Uploaded: {selectedDocPreview.uploadedAt || 'Oct 24, 2024'}</p>
              <p>File Size: {selectedDocPreview.size}</p>
              <p className="pt-2 text-[#45464d] dark:text-[#c6c6cd]">
                [PREVIEW DATA]: Verified digital signature attached. Contains itemized accounting statement and Bursar charge reconciliation ledger.
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  alert(`Downloaded ${selectedDocPreview.name}`);
                  setSelectedDocPreview(null);
                }}
                className="px-4 py-2 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] text-xs font-label-caps uppercase rounded"
              >
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Status Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] rounded-md shadow-2xl p-6 relative">
            <button
              onClick={() => setShowStatusModal(false)}
              className="absolute top-4 right-4 text-[#76777d]"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
            <h3 className="font-headline-lg text-lg font-bold text-[#0f172a] dark:text-[#dae2fd] mb-4">
              Update Grievance Status
            </h3>

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label className="block font-label-caps text-xs uppercase text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  New Status
                </label>
                <select
                  value={newStatusSelection}
                  onChange={(e) => setNewStatusSelection(e.target.value)}
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                >
                  <option value="UNDER_REVIEW">Under Review</option>
                  <option value="ACTION_REQUIRED">Action Required</option>
                  <option value="COMMITTEE_REVIEW">Committee Review</option>
                  <option value="RESOLVED">Resolved</option>
                </select>
              </div>

              <div>
                <label className="block font-label-caps text-xs uppercase text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  Official Administrative Note
                </label>
                <textarea
                  rows="3"
                  value={officerNote}
                  onChange={(e) => setOfficerNote(e.target.value)}
                  placeholder="Reason for status transition or committee findings..."
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowStatusModal(false)}
                  className="px-4 py-2 text-xs font-label-caps text-[#76777d]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] text-xs font-label-caps uppercase rounded"
                >
                  Confirm Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
