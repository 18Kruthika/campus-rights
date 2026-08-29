import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const SignUp = () => {
  const { signup, isDarkMode, toggleTheme } = useCampusStore();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    usn: '',
    department: 'Department of Computer Science & Engineering',
    role: 'STUDENT',
    password: '',
    confirmPassword: '',
    agreeHonorCode: false
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const DEPARTMENTS = [
    'Department of Computer Science & Engineering',
    'Department of Information Science & Engineering',
    'Department of Electrical & Electronics',
    'Department of Mechanical Engineering',
    'Department of Civil & Environmental Engineering',
    'School of Management & Humanities',
    'Office of Campus Infrastructure & Facilities',
    'Ombuds Directorate'
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (!formData.agreeHonorCode) {
      setErrorMessage('Please agree to the Academic Code of Conduct.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const result = await signup(formData);
      if (result.success) {
        if (result.role === 'ADMIN') {
          navigate('/admin', { replace: true });
        } else {
          navigate('/dashboard', { replace: true });
        }
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to create profile.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcf9f6] dark:bg-[#0b1329] text-[#1c1c1a] dark:text-[#e2e2e5] flex flex-col justify-between transition-colors duration-300 font-sans">
      <header className="w-full px-6 py-4 flex justify-between items-center max-w-7xl mx-auto border-b border-[#c6c6cd]/30 dark:border-[#45464d]/30">
        <Link to="/" className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-[#0f172a] dark:bg-[#3b82f6] text-white flex items-center justify-center">
            <span className="material-symbols-outlined text-[20px]">school</span>
          </div>
          <span className="font-headline-lg font-bold text-sm text-[#0f172a] dark:text-white">Smart Campus AI</span>
        </Link>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <span className="material-symbols-outlined text-[18px]">
            {isDarkMode ? 'light_mode' : 'dark_mode'}
          </span>
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="bg-white dark:bg-[#131b2e] rounded-3xl border border-[#c6c6cd]/60 dark:border-[#45464d]/60 shadow-xl max-w-xl w-full p-8 sm:p-10 space-y-6">
          <div>
            <span className="text-[10px] font-label-caps uppercase tracking-wider text-[#6f5c24] dark:text-[#fbe09b]">
              Student & Staff Registration
            </span>
            <h2 className="font-headline-xl text-2xl font-bold text-[#0f172a] dark:text-white mt-1">
              Create Smart Campus Account
            </h2>
            <p className="text-xs text-[#76777d]">
              Register to submit grievances, upload damage photos, and track resolution timelines.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-xs text-red-600 dark:text-red-300">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-label-caps uppercase text-[#76777d] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="e.g. Alex Morgan"
                  className="w-full rounded-xl border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] px-3.5 py-2 text-xs text-[#0f172a] dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#76777d] mb-1">Student USN / Employee ID *</label>
                <input
                  type="text"
                  required
                  name="usn"
                  value={formData.usn}
                  onChange={handleInputChange}
                  placeholder="e.g. 1RV22CS104"
                  className="w-full rounded-xl border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] px-3.5 py-2 text-xs text-[#0f172a] dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-label-caps uppercase text-[#76777d] mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="alex.m@university.edu"
                  className="w-full rounded-xl border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] px-3.5 py-2 text-xs text-[#0f172a] dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#76777d] mb-1">Account Role</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] px-3.5 py-2 text-xs text-[#0f172a] dark:text-white"
                >
                  <option value="STUDENT">Student / Scholar</option>
                  <option value="ADMIN">Facilities Administrator / Officer</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-label-caps uppercase text-[#76777d] mb-1">Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                className="w-full rounded-xl border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] px-3.5 py-2 text-xs text-[#0f172a] dark:text-white"
              >
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-label-caps uppercase text-[#76777d] mb-1">Password *</label>
                <input
                  type="password"
                  required
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] px-3.5 py-2 text-xs text-[#0f172a] dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#76777d] mb-1">Confirm Password *</label>
                <input
                  type="password"
                  required
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] px-3.5 py-2 text-xs text-[#0f172a] dark:text-white"
                />
              </div>
            </div>

            <label className="flex items-start space-x-2.5 cursor-pointer pt-2">
              <input
                type="checkbox"
                name="agreeHonorCode"
                checked={formData.agreeHonorCode}
                onChange={handleInputChange}
                className="mt-0.5 rounded border-[#c6c6cd] text-[#0f172a]"
              />
              <span className="text-xs text-[#45464d] dark:text-[#c6c6cd]">
                I agree to the University Honor Code and Campus Facilities Reporting Guidelines.
              </span>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#0f172a] dark:bg-[#3b82f6] text-white py-3 rounded-xl text-xs font-label-caps uppercase tracking-wider hover:opacity-90 transition-all flex items-center justify-center space-x-2 shadow-sm disabled:opacity-50"
            >
              {isLoading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <span>Register & Open Portal</span>
              )}
            </button>

            <div className="text-center pt-2">
              <span className="text-xs text-[#76777d]">Already have an active account? </span>
              <Link to="/login" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                Sign In
              </Link>
            </div>
          </form>
        </div>
      </main>

      <footer className="py-4 text-center text-xs text-gray-400 border-t border-[#c6c6cd]/20">
        © {new Date().getFullYear()} Smart Campus AI – Campus Rights & Grievance Redressal
      </footer>
    </div>
  );
};
