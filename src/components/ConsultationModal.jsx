import React, { useState } from 'react';
import { useCampusStore } from '../services/store';

export const ConsultationModal = ({ isOpen, onClose }) => {
  const { user } = useCampusStore();
  const [topic, setTopic] = useState('Academic Grievance & Grade Appeal');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('10:00 AM');
  const [advisor, setAdvisor] = useState('Eleanor Vance, Institutional Ombudsperson');
  const [notes, setNotes] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md shadow-2xl p-6 sm:p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#76777d] hover:text-[#0f172a] dark:hover:text-[#e2e2e5]"
        >
          <span className="material-symbols-outlined text-[22px]">close</span>
        </button>

        {isSubmitted ? (
          <div className="py-8 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#f8dd98] text-[#746128] flex items-center justify-center">
              <span className="material-symbols-outlined text-[32px]">event_available</span>
            </div>
            <h3 className="font-headline-lg text-2xl font-bold text-[#0f172a] dark:text-[#dae2fd]">
              Consultation Scheduled
            </h3>
            <p className="font-body-md text-sm text-[#45464d] dark:text-[#c6c6cd] max-w-sm mx-auto">
              A calendar invite and formal confirmation have been dispatched to <strong>{user.email}</strong>.
            </p>
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <span className="font-label-caps text-xs uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
                Academic Rights Advisory
              </span>
              <h2 className="font-headline-lg text-2xl font-bold text-[#0f172a] dark:text-[#dae2fd] mt-1">
                Schedule a Consultation
              </h2>
              <p className="font-body-md text-sm text-[#45464d] dark:text-[#c6c6cd] mt-1">
                Meet with an ombudsperson or faculty advocate under strict confidential institutional privilege.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  Advisory Topic
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                >
                  <option>Academic Grievance & Grade Appeal</option>
                  <option>Financial / Tuition Fee Dispute</option>
                  <option>Disciplinary Hearing Representation</option>
                  <option>Retaliation & Whistleblower Guidance</option>
                  <option>General Student Rights Clarification</option>
                </select>
              </div>

              <div>
                <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  Designated Advisor / Ombuds
                </label>
                <select
                  value={advisor}
                  onChange={(e) => setAdvisor(e.target.value)}
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                >
                  <option>Eleanor Vance, Institutional Ombudsperson</option>
                  <option>Dr. Alistair Vance, Dean of Academic Affairs</option>
                  <option>Sarah Jenkins, Campus ADA & Access Coordinator</option>
                  <option>Student Legal Services Counsel</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                  />
                </div>
                <div>
                  <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                    Time Slot
                  </label>
                  <select
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                  >
                    <option>09:30 AM - 10:15 AM</option>
                    <option>11:00 AM - 11:45 AM</option>
                    <option>02:00 PM - 02:45 PM</option>
                    <option>04:15 PM - 05:00 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  Brief Context / Case Reference (Optional)
                </label>
                <textarea
                  rows="3"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Provide reference numbers (e.g. #CR-2024-8921) or key concerns..."
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5] placeholder:text-[#76777d]"
                ></textarea>
              </div>

              <div className="pt-3 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-label-caps uppercase text-[#45464d] dark:text-[#c6c6cd] hover:underline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] text-xs font-label-caps uppercase tracking-wider rounded hover:opacity-90 transition-opacity"
                >
                  Confirm Appointment
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
