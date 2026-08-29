import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const Login = () => {
  const { login, resetPassword, isDarkMode, toggleTheme } = useCampusStore();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const [selectedRole, setSelectedRole] = useState('STUDENT');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [forgotModal, setForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    try {
      const result = await login(email, password, selectedRole);
      if (result.success) {
        if (result.role === 'ADMIN') {
          navigate('/admin', { replace: true });
        } else {
          navigate('/dashboard', { replace: true });
        }
      }
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemo = (role) => {
    if (role === 'student') {
      setSelectedRole('STUDENT');
      setEmail('student@university.edu');
      setPassword('Scholar2024!');
    } else {
      setSelectedRole('ADMIN');
      setEmail('facilities.admin@university.edu');
      setPassword('AdminDirector2024!');
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail) return;
    await resetPassword(forgotEmail);
    setForgotSent(true);
  };

  return (
    <div className="min-h-screen bg-[#fcf9f6] dark:bg-[#0b1329] text-[#1c1c1a] dark:text-[#e2e2e5] flex flex-col justify-between transition-colors duration-300 font-sans">
      {/* Top Bar */}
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

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="bg-white dark:bg-[#131b2e] rounded-3xl border border-[#c6c6cd]/60 dark:border-[#45464d]/60 shadow-xl max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          {/* Left Column: Form */}
          <div className="md:col-span-7 p-8 sm:p-10 space-y-6">
            <div>
              <span className="text-[10px] font-label-caps uppercase tracking-wider text-[#6f5c24] dark:text-[#fbe09b]">
                Authorized Authentication
              </span>
              <h2 className="font-headline-xl text-2xl font-bold text-[#0f172a] dark:text-white mt-1">
                Sign In to Portal
              </h2>
              <p className="text-xs text-[#76777d]">
                Campus damage detection & grievance redressal terminal.
              </p>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-xs text-red-600 dark:text-red-300">
                {errorMessage}
              </div>
            )}

            {/* Role Selectors */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#f0edea] dark:bg-[#1e293b] rounded-xl text-xs font-label-caps">
              <button
                type="button"
                onClick={() => setSelectedRole('STUDENT')}
                className={`py-2 rounded-lg transition-all ${
                  selectedRole === 'STUDENT'
                    ? 'bg-[#0f172a] text-white dark:bg-[#3b82f6] font-bold shadow-xs'
                    : 'text-[#45464d] dark:text-[#94a3b8]'
                }`}
              >
                Scholar / Student
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole('ADMIN')}
                className={`py-2 rounded-lg transition-all ${
                  selectedRole === 'ADMIN'
                    ? 'bg-[#0f172a] text-white dark:bg-[#3b82f6] font-bold shadow-xs'
                    : 'text-[#45464d] dark:text-[#94a3b8]'
                }`}
              >
                Facilities / Admin
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-label-caps uppercase text-[#76777d] mb-1">
                  Institutional Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={selectedRole === 'ADMIN' ? 'admin@university.edu' : 'student@university.edu'}
                  className="w-full rounded-xl border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] px-4 py-2.5 text-sm text-[#0f172a] dark:text-white"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-label-caps uppercase text-[#76777d]">Password</label>
                  <button
                    type="button"
                    onClick={() => { setForgotModal(true); setForgotSent(false); setForgotEmail(email); }}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full rounded-xl border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] px-4 py-2.5 text-sm text-[#0f172a] dark:text-white pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#0f172a] dark:bg-[#3b82f6] text-white py-3 rounded-xl text-xs font-label-caps uppercase tracking-wider hover:opacity-90 transition-all flex items-center justify-center space-x-2 shadow-sm disabled:opacity-50"
              >
                {isLoading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <span>Sign In as {selectedRole}</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </>
                )}
              </button>

              {/* Quick Demo Credentials */}
              <div className="pt-2 border-t border-[#c6c6cd]/30 dark:border-[#45464d]/30 space-y-2">
                <span className="text-[10px] font-label-caps uppercase text-[#76777d] block text-center">
                  Instant Test Logins
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickDemo('student')}
                    className="px-3 py-1.5 rounded-lg border border-[#c6c6cd] dark:border-[#45464d] text-xs hover:bg-[#f0edea] dark:hover:bg-[#1e293b]"
                  >
                    Scholar Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemo('admin')}
                    className="px-3 py-1.5 rounded-lg border border-[#c6c6cd] dark:border-[#45464d] text-xs hover:bg-[#f0edea] dark:hover:bg-[#1e293b]"
                  >
                    Admin Demo
                  </button>
                </div>
              </div>

              <div className="text-center pt-2">
                <span className="text-xs text-[#76777d]">Don't have an account? </span>
                <Link to="/signup" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                  Create Student Profile
                </Link>
              </div>
            </form>
          </div>

          {/* Right Column: Hero Graphic */}
          <div className="hidden md:flex md:col-span-5 bg-gradient-to-br from-[#0f172a] to-[#1e293b] p-8 text-white flex-col justify-between relative">
            <div>
              <span className="px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-[10px] font-label-caps uppercase">
                Supabase Protected
              </span>
              <h3 className="font-headline-lg text-xl font-bold mt-4 leading-snug">
                Smart Campus Redressal & Infrastructure Vision
              </h3>
              <p className="text-xs text-gray-300 mt-2 leading-relaxed">
                Automated triage and damage verification powered by computer vision and live Supabase Postgres database.
              </p>
            </div>

            <div className="space-y-3 pt-6 border-t border-white/10 text-xs text-gray-300">
              <div className="flex items-center space-x-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Row Level Security (RLS) enabled</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>AI Confidence Score Estimation</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Instant Facilities SLA Dispatch</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Forgot Password Modal */}
      {forgotModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#131b2e] rounded-2xl max-w-sm w-full p-6 space-y-4 border border-[#c6c6cd]/60 dark:border-[#45464d]/60 shadow-2xl">
            <div className="flex justify-between items-start">
              <h3 className="font-headline-md text-base font-bold text-[#0f172a] dark:text-white">
                Reset Password
              </h3>
              <button onClick={() => setForgotModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            {forgotSent ? (
              <div className="text-center py-4 space-y-2">
                <span className="material-symbols-outlined text-[36px] text-emerald-500">mark_email_read</span>
                <p className="text-xs text-[#0f172a] dark:text-white font-semibold">
                  Password reset link sent!
                </p>
                <p className="text-[11px] text-gray-400">
                  Please inspect your inbox for instructions to reset your account password.
                </p>
                <button
                  onClick={() => setForgotModal(false)}
                  className="mt-2 bg-[#0f172a] dark:bg-[#3b82f6] text-white px-4 py-1.5 rounded-lg text-xs"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-3">
                <p className="text-xs text-gray-500">
                  Enter your registered institutional email to receive a secure password recovery link.
                </p>
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="student@university.edu"
                  className="w-full rounded-lg border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] px-3 py-2 text-xs text-[#0f172a] dark:text-white"
                />
                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotModal(false)}
                    className="px-3 py-1.5 border border-[#c6c6cd] dark:border-[#45464d] rounded-lg text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-[#0f172a] dark:bg-[#3b82f6] text-white px-4 py-1.5 rounded-lg text-xs font-label-caps uppercase"
                  >
                    Send Link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-gray-400 border-t border-[#c6c6cd]/20">
        © {new Date().getFullYear()} Smart Campus AI – Campus Rights & Grievance Redressal
      </footer>
    </div>
  );
};
