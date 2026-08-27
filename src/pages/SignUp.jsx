import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const SignUp = () => {
  const { signup, isDarkMode, toggleTheme } = useCampusStore();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    usn: '',
    email: '',
    department: 'Department of Computer Science & Engineering',
    year: '3rd Year (Junior)',
    password: '',
    confirmPassword: '',
    agreeTerms: true
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!formData.fullName.trim()) {
      setError('Full Name is required.');
      return;
    }
    if (!formData.usn.trim()) {
      setError('University Seat Number (USN) is required.');
      return;
    }
    if (!formData.email.trim()) {
      setError('Institutional email address is required.');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!formData.agreeTerms) {
      setError('You must accept the Academic Integrity Charter & Privacy Terms.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const res = signup(formData);
      setIsLoading(false);
      if (res && res.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#fcf9f6] dark:bg-[#121316] text-[#1c1c1a] dark:text-[#e2e2e5] flex items-center justify-center p-4 sm:p-8 selection:bg-[#f8dd98] selection:text-[#746128] relative">
      {/* Top Floating Theme Toggle */}
      <button
        onClick={toggleTheme}
        title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        aria-label={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        className="absolute top-4 right-4 z-50 flex items-center space-x-1.5 px-3 py-1.5 rounded-md border border-[#c6c6cd] dark:border-[#45464d] bg-[#ffffff] dark:bg-[#1e1f23] text-[#0f172a] dark:text-[#dae2fd] hover:bg-[#f0edea] dark:hover:bg-[#292a2e] shadow-sm transition-all text-xs font-label-caps uppercase"
      >
        <span>{isDarkMode ? '☀️' : '🌙'}</span>
        <span>{isDarkMode ? 'Light' : 'Dark'}</span>
      </button>

      <div className="w-full max-w-4xl grid md:grid-cols-12 border border-[#c6c6cd] dark:border-[#45464d] bg-[#ffffff] dark:bg-[#1e1f23] rounded-md shadow-2xl overflow-hidden">
        {/* Left Column: Academic Credentials Form (7 cols) */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <span className="font-label-caps text-xs uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
              Scholar Registration
            </span>
            <h1 className="font-headline-xl text-3xl font-bold text-[#0f172a] dark:text-[#dae2fd] mt-1">
              Create Portal Account
            </h1>
            <p className="font-body-md text-xs sm:text-sm text-[#45464d] dark:text-[#c6c6cd] mt-1">
              Authenticate your identity to submit and track university grievances and rights appeals.
            </p>
          </div>

          {error && (
            <div className="mb-4 bg-[#ffdad6] text-[#93000a] border-l-4 border-[#ba1a1a] p-3 flex gap-2.5 items-center rounded-r text-xs font-metadata">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-label-caps text-[11px] uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  Full Legal Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Kruthika Saravanan"
                  required
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                />
              </div>
              <div>
                <label className="block font-label-caps text-[11px] uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  University Seat Number (USN)
                </label>
                <input
                  type="text"
                  name="usn"
                  value={formData.usn}
                  onChange={handleChange}
                  placeholder="1AH25AI022"
                  required
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-label-caps text-[11px] uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  Institutional Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="student@campus.edu"
                  required
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                />
              </div>
              <div>
                <label className="block font-label-caps text-[11px] uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  Academic Standing / Year
                </label>
                <select
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                >
                  <option>1st Year (Freshman)</option>
                  <option>2nd Year (Sophomore)</option>
                  <option>3rd Year (Junior)</option>
                  <option>4th Year (Senior)</option>
                  <option>Graduate / Post-Graduate Scholar</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-label-caps text-[11px] uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                Academic Department
              </label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
              >
                <option>Department of Artificial Intelligence & Data Science</option>
                <option>Department of Computer Science & Engineering</option>
                <option>Department of Electrical & Electronics</option>
                <option>School of Law & Jurisprudence</option>
                <option>Department of Mechanical & Aerospace Sciences</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-label-caps text-[11px] uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••••••"
                  required
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                />
              </div>
              <div>
                <label className="block font-label-caps text-[11px] uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••••••"
                  required
                  className="w-full px-3 py-2 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                />
              </div>
            </div>

            <label className="flex items-start space-x-2.5 pt-1 cursor-pointer">
              <input
                type="checkbox"
                name="agreeTerms"
                checked={formData.agreeTerms}
                onChange={handleChange}
                className="mt-0.5 rounded border-[#c6c6cd] text-[#0f172a] focus:ring-[#0f172a]"
              />
              <span className="font-metadata text-xs text-[#45464d] dark:text-[#c6c6cd] leading-relaxed">
                I certify that I am an actively enrolled scholar and agree to abide by the University Honor Code & FERPA Privacy Protections.
              </span>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] py-3 px-6 rounded font-label-caps text-xs uppercase tracking-widest hover:opacity-90 active:scale-[0.99] transition-all flex items-center justify-center space-x-2 shadow-sm disabled:opacity-50 mt-2"
            >
              {isLoading ? (
                <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <>
                  <span>COMPLETE REGISTRATION</span>
                  <span className="material-symbols-outlined text-[16px]">how_to_reg</span>
                </>
              )}
            </button>

            <div className="text-center pt-2">
              <p className="font-body-md text-xs text-[#45464d] dark:text-[#c6c6cd]">
                Already have an authorized profile?{' '}
                <Link
                  to="/login"
                  className="text-[#0f172a] dark:text-[#dae2fd] font-semibold underline decoration-[#c6c6cd] hover:decoration-current underline-offset-4"
                >
                  Sign In Here
                </Link>
              </p>
            </div>
          </form>
        </div>

        {/* Right Column: Institutional Identity Banner (5 cols) */}
        <div className="hidden md:flex md:col-span-5 bg-[#131b2e] text-[#dae2fd] flex-col justify-between p-8 border-l border-[#c6c6cd]/20 relative">
          <div className="space-y-6">
            <div className="w-12 h-12 rounded-full bg-[#dae2fd] text-[#131b2e] flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]">school</span>
            </div>
            <div>
              <h3 className="font-headline-lg text-2xl font-bold text-[#ffffff]">
                Campus Rights Network
              </h3>
              <p className="font-body-md text-xs text-[#bec6e0] mt-2 leading-relaxed">
                Direct integration with University Ombudsperson, Equal Opportunities Board, and Academic Standing Committees.
              </p>
            </div>
            <div className="space-y-3 pt-4 border-t border-[#dae2fd]/10">
              <div className="flex items-start space-x-2.5">
                <span className="material-symbols-outlined text-[#fbe09b] text-[18px]">verified</span>
                <span className="font-metadata text-xs text-[#dae2fd]">
                  End-to-end encryption on all evidence files
                </span>
              </div>
              <div className="flex items-start space-x-2.5">
                <span className="material-symbols-outlined text-[#fbe09b] text-[18px]">verified</span>
                <span className="font-metadata text-xs text-[#dae2fd]">
                  Guaranteed protection under anti-retaliation statutes
                </span>
              </div>
              <div className="flex items-start space-x-2.5">
                <span className="material-symbols-outlined text-[#fbe09b] text-[18px]">verified</span>
                <span className="font-metadata text-xs text-[#dae2fd]">
                  AI-assisted policy analysis & legal draft generator
                </span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#dae2fd]/10 text-center">
            <p className="font-label-caps text-[10px] uppercase text-[#7c839b]">
              Office of the Academic Ombudsperson
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
