import React, { useState } from 'react';
import { useCampusStore } from '../services/store';

export const StudentProfile = () => {
  const { user, updateProfile, complaints } = useCampusStore();
  const [isEditing, setIsEditing] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone,
    department: user.department,
    address: user.address,
    advisor: user.advisor,
    emergencyName: user.emergencyContact.name,
    emergencyPhone: user.emergencyContact.phone,
    twoFactorAuth: user.preferences.twoFactorAuth,
    emailNotifications: user.preferences.emailNotifications,
    anonymousDefault: user.preferences.anonymousSubmissionsDefault
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      department: formData.department,
      address: formData.address,
      advisor: formData.advisor,
      emergencyContact: {
        ...user.emergencyContact,
        name: formData.emergencyName,
        phone: formData.emergencyPhone
      },
      preferences: {
        ...user.preferences,
        twoFactorAuth: formData.twoFactorAuth,
        emailNotifications: formData.emailNotifications,
        anonymousSubmissionsDefault: formData.anonymousDefault
      }
    });

    setIsEditing(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="py-6 space-y-8 w-full min-w-0 animate-in fade-in duration-300">
      {/* Header */}
      <div className="border-b border-[#c6c6cd]/60 dark:border-[#45464d]/60 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label-caps text-xs uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
            Institutional Credentials & Records
          </span>
          <h1 className="font-headline-xl text-3xl font-bold text-[#0f172a] dark:text-[#dae2fd] mt-0.5 leading-tight">
            Scholar Profile
          </h1>
          <p className="font-body-md text-xs sm:text-sm text-[#45464d] dark:text-[#c6c6cd] mt-0.5">
            Verified academic identity, confidentiality credentials, and grievance authorization.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {savedSuccess && (
            <span className="text-xs font-metadata text-[#6f5c24] dark:text-[#fbe09b] flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              <span>Profile updated</span>
            </span>
          )}
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] rounded text-xs font-label-caps uppercase tracking-wider hover:opacity-90 flex items-center gap-1.5 transition-opacity"
          >
            <span className="material-symbols-outlined text-[16px]">
              {isEditing ? 'close' : 'edit'}
            </span>
            <span>{isEditing ? 'Cancel Edit' : 'Edit Credentials'}</span>
          </button>
        </div>
      </div>

      {/* Main Profile Card */}
      <div className="bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md shadow-xs p-6 sm:p-8 w-full min-w-0">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-[#c6c6cd]/50 w-full min-w-0">
          <div className="flex items-center space-x-4 min-w-0">
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="w-16 sm:w-20 h-16 sm:h-20 rounded-full object-cover border-2 border-[#0f172a] dark:border-[#dae2fd] shadow-sm shrink-0"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-headline-lg text-xl sm:text-2xl font-bold text-[#0f172a] dark:text-[#dae2fd]">
                  {user.name}
                </h2>
                <span className="inline-flex items-center px-2 py-0.5 bg-[#f8dd98] text-[#746128] font-label-caps text-[10px] font-bold rounded">
                  VERIFIED SCHOLAR
                </span>
              </div>
              <p className="font-metadata text-xs text-[#45464d] dark:text-[#c6c6cd] mt-0.5">
                USN: <strong className="font-mono text-[#0f172a] dark:text-[#dae2fd]">{user.usn}</strong> • {user.year}
              </p>
              <p className="font-metadata text-xs text-[#76777d] truncate">
                {user.department} • {user.school}
              </p>
            </div>
          </div>

          {/* Quick Stats Pill */}
          <div className="grid grid-cols-3 gap-4 p-3 bg-[#f6f3f0] dark:bg-[#131b2e] border border-[#c6c6cd]/50 rounded-md text-center shrink-0 w-full md:w-auto">
            <div>
              <span className="font-headline-lg text-lg font-bold text-[#0f172a] dark:text-[#dae2fd]">
                {complaints.length}
              </span>
              <span className="block font-label-caps text-[9px] uppercase text-[#76777d]">
                Cases Filed
              </span>
            </div>
            <div>
              <span className="font-headline-lg text-lg font-bold text-[#0f172a] dark:text-[#dae2fd]">
                {user.gpa}
              </span>
              <span className="block font-label-caps text-[9px] uppercase text-[#76777d]">
                Cum. GPA
              </span>
            </div>
            <div>
              <span className="font-headline-lg text-lg font-bold text-[#6f5c24] dark:text-[#fbe09b]">
                Active
              </span>
              <span className="block font-label-caps text-[9px] uppercase text-[#76777d]">
                Good Standing
              </span>
            </div>
          </div>
        </div>

        {/* Profile Content / Edit Form */}
        <form onSubmit={handleSave} className="pt-6 space-y-6 w-full min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full min-w-0">
            <div>
              <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                Full Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                />
              ) : (
                <p className="font-body-md text-sm text-[#0f172a] dark:text-[#dae2fd] font-medium">
                  {user.name}
                </p>
              )}
            </div>

            <div>
              <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                Institutional Email
              </label>
              {isEditing ? (
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                />
              ) : (
                <p className="font-body-md text-sm text-[#0f172a] dark:text-[#dae2fd] font-medium font-mono truncate">
                  {user.email}
                </p>
              )}
            </div>

            <div>
              <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                Contact Phone
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                />
              ) : (
                <p className="font-body-md text-sm text-[#0f172a] dark:text-[#dae2fd] font-medium">
                  {user.phone}
                </p>
              )}
            </div>

            <div>
              <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                Academic Advisor
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="advisor"
                  value={formData.advisor}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                />
              ) : (
                <p className="font-body-md text-sm text-[#0f172a] dark:text-[#dae2fd] font-medium">
                  {user.advisor}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                Campus Residential Address
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                />
              ) : (
                <p className="font-body-md text-sm text-[#0f172a] dark:text-[#dae2fd] font-medium">
                  {user.address}
                </p>
              )}
            </div>
          </div>

          {/* Privacy & Security Section */}
          <div className="pt-6 border-t border-[#c6c6cd]/50 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-headline-lg text-lg font-bold text-[#0f172a] dark:text-[#dae2fd]">
                FERPA Privacy & Data Governance
              </h3>
              <button
                type="button"
                onClick={() => {
                  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
                    exportedAt: new Date().toISOString(),
                    scholar: user,
                    grievanceHistory: complaints
                  }, null, 2));
                  const a = document.createElement('a');
                  a.href = dataStr;
                  a.download = `Scholar_Data_Archive_${user.usn}.json`;
                  a.click();
                }}
                className="text-xs font-label-caps uppercase text-[#6f5c24] dark:text-[#fbe09b] hover:underline flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[16px]">file_download</span>
                <span>Download My Data Archive</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex items-start space-x-3 p-4 bg-[#fcf9f6] dark:bg-[#131b2e] border border-[#c6c6cd]/60 rounded cursor-pointer">
                <input
                  type="checkbox"
                  name="twoFactorAuth"
                  checked={formData.twoFactorAuth}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="mt-0.5 rounded text-[#0f172a]"
                />
                <div>
                  <span className="font-body-md text-xs font-semibold text-[#0f172a] dark:text-[#dae2fd] block">
                    Two-Factor Authentication (2FA)
                  </span>
                  <span className="font-metadata text-xs text-[#76777d]">
                    Requires hardware token or university authenticator code for session login.
                  </span>
                </div>
              </label>

              <label className="flex items-start space-x-3 p-4 bg-[#fcf9f6] dark:bg-[#131b2e] border border-[#c6c6cd]/60 rounded cursor-pointer">
                <input
                  type="checkbox"
                  name="emailNotifications"
                  checked={formData.emailNotifications}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="mt-0.5 rounded text-[#0f172a]"
                />
                <div>
                  <span className="font-body-md text-xs font-semibold text-[#0f172a] dark:text-[#dae2fd] block">
                    Encrypted Email Audit Alerts
                  </span>
                  <span className="font-metadata text-xs text-[#76777d]">
                    Receive PGP-signed notification emails on ombuds review timestamps.
                  </span>
                </div>
              </label>

              <label className="flex items-start space-x-3 p-4 bg-[#fcf9f6] dark:bg-[#131b2e] border border-[#c6c6cd]/60 rounded cursor-pointer">
                <input
                  type="checkbox"
                  name="anonymousDefault"
                  checked={formData.anonymousDefault}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="mt-0.5 rounded text-[#0f172a]"
                />
                <div>
                  <span className="font-body-md text-xs font-semibold text-[#0f172a] dark:text-[#dae2fd] block">
                    Default to Anonymous Whistleblower Mode
                  </span>
                  <span className="font-metadata text-xs text-[#76777d]">
                    Automatically pre-selects identity redaction when opening new incident reports.
                  </span>
                </div>
              </label>

              <div className="p-4 bg-[#f0edea] dark:bg-[#1a233a] border border-[#c6c6cd]/60 rounded flex items-start space-x-3">
                <span className="material-symbols-outlined text-[#6f5c24] dark:text-[#fbe09b] text-[20px] mt-0.5">
                  policy
                </span>
                <div>
                  <span className="font-body-md text-xs font-semibold text-[#0f172a] dark:text-[#dae2fd] block">
                    Statutory FERPA Disclosure
                  </span>
                  <span className="font-metadata text-xs text-[#45464d] dark:text-[#c6c6cd]">
                    All grievance submissions are strictly sealed under 34 CFR § 99.30 and may not be disclosed to prospective employers or external bodies.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {isEditing && (
            <div className="pt-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 text-xs font-label-caps uppercase text-[#76777d]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] text-xs font-label-caps uppercase tracking-wider rounded hover:opacity-90"
              >
                Save Changes
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
