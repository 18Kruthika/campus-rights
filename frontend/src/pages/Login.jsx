import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const Login = () => {
  const { login, isDarkMode, toggleTheme } = useCampusStore();
  const navigate = useNavigate();
  const location = useLocation();

  // Step 1: Explicit Role Selection ('STUDENT' | 'ADMIN')
  const [selectedRole, setSelectedRole] = useState('STUDENT');

  // Step 2: Credentials
  const [usn, setUsn] = useState('1AH25AI022');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleChange = (role) => {
    setSelectedRole(role);
    setError('');
    if (role === 'ADMIN') {
      if (usn === '1AH25AI022') setUsn('ADMIN-OMBUDS-01');
      if (password === 'password123') setPassword('adminpass');
    } else {
      if (usn === 'ADMIN-OMBUDS-01') setUsn('1AH25AI022');
      if (password === 'adminpass') setPassword('password123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!usn.trim()) {
      setError(selectedRole === 'ADMIN' ? 'Officer ID or Admin Email is required.' : 'University Seat Number (USN) or Student ID is required.');
      return;
    }
    if (!password.trim()) {
      setError('Password is required.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await login({ usn, password, selectedRole });
      setIsLoading(false);
      
      const fromPath = location.state?.from?.pathname;
      if (result.role === 'ADMIN') {
        navigate(fromPath && fromPath.startsWith('/admin') ? fromPath : '/admin', { replace: true });
      } else {
        navigate(fromPath && !fromPath.startsWith('/admin') ? fromPath : '/dashboard', { replace: true });
      }
    } catch (err) {
      setIsLoading(false);
      setError(err.message || 'Authentication failed. Please check your credentials.');
    }
  };

  const handleQuickDemo = (role) => {
    if (role === 'admin') {
      setSelectedRole('ADMIN');
      setUsn('ADMIN-OMBUDS-01');
      setPassword('adminpass');
      setError('');
    } else {
      setSelectedRole('STUDENT');
      setUsn('1AH25AI022');
      setPassword('password123');
      setError('');
    }
  };

  return (
    <div className="min-h-screen bg-[#fcf9f6] dark:bg-[#121316] text-[#1c1c1a] dark:text-[#e2e2e5] flex selection:bg-[#f8dd98] selection:text-[#746128] relative">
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

      <main className="w-full flex flex-col md:flex-row min-h-screen">
        {/* Left Column: Form Canvas (approx 5/12 width) */}
        <section className="w-full md:w-5/12 flex flex-col justify-center px-6 sm:px-12 md:px-16 py-12 min-h-screen relative z-10">
          {/* Branding */}
          <div className="mb-8">
            <div className="flex items-center space-x-2.5 mb-2">
              <span className="material-symbols-outlined text-[28px] text-[#0f172a] dark:text-[#dae2fd]">
                account_balance
              </span>
              <span className="font-label-caps text-xs uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
                University Governance
              </span>
            </div>
            <h1 className="font-display-lg text-3xl sm:text-4xl lg:text-5xl text-[#0f172a] dark:text-[#dae2fd] mb-2 leading-tight">
              Campus Rights
            </h1>
            <p className="font-body-md text-xs sm:text-sm text-[#45464d] dark:text-[#c6c6cd] max-w-md leading-relaxed">
              Institutional Access Portal. Select your role and sign in with authorized university credentials.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="w-full max-w-md flex flex-col gap-5" noValidate>
            {/* Global Error Alert */}
            {error && (
              <div className="bg-[#ffdad6] text-[#93000a] border-l-4 border-[#ba1a1a] p-4 flex gap-3 items-start rounded-r shadow-xs animate-in fade-in duration-150">
                <span className="material-symbols-outlined shrink-0 text-[#ba1a1a] mt-0.5 text-[20px]">
                  error
                </span>
                <div className="flex flex-col">
                  <span className="font-label-caps text-xs font-bold uppercase tracking-wider">
                    Authentication Alert
                  </span>
                  <span className="font-metadata text-xs mt-0.5">{error}</span>
                </div>
              </div>
            )}

            {/* Step 1: Role Selection */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <label className="font-label-caps text-xs text-[#45464d] dark:text-[#c6c6cd] uppercase tracking-widest font-semibold">
                  Step 1: Select Your Role
                </label>
                <span className="text-[10px] font-metadata text-[#76777d]">
                  {selectedRole === 'STUDENT' ? 'Student Interface' : 'Administrative Oversight'}
                </span>
              </div>

              <div
                role="radiogroup"
                aria-label="Institutional Role Selection"
                className="grid grid-cols-2 gap-3"
              >
                {/* Student Card */}
                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedRole === 'STUDENT'}
                  onClick={() => handleRoleChange('STUDENT')}
                  className={`p-3.5 rounded-md text-left transition-all border relative flex flex-col justify-between ${
                    selectedRole === 'STUDENT'
                      ? 'border-[#0f172a] dark:border-[#dae2fd] bg-[#f8dd98]/30 dark:bg-[#1e293b] shadow-xs ring-1 ring-[#0f172a] dark:ring-[#dae2fd]'
                      : 'border-[#c6c6cd] dark:border-[#45464d] bg-[#ffffff] dark:bg-[#1a1b1e] hover:border-[#0f172a]/50 dark:hover:border-[#dae2fd]/50 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="material-symbols-outlined text-[24px] text-[#0f172a] dark:text-[#dae2fd]">
                      school
                    </span>
                    {selectedRole === 'STUDENT' && (
                      <span className="material-symbols-outlined text-[16px] text-[#6f5c24] dark:text-[#fbe09b]">
                        check_circle
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-body-md text-sm font-bold text-[#0f172a] dark:text-[#dae2fd] leading-tight">
                      Student / Scholar
                    </p>
                    <p className="font-metadata text-[10px] text-[#45464d] dark:text-[#c6c6cd] mt-0.5 leading-snug">
                      Grievance filing, tracking & rights AI
                    </p>
                  </div>
                </button>

                {/* Admin Card */}
                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedRole === 'ADMIN'}
                  onClick={() => handleRoleChange('ADMIN')}
                  className={`p-3.5 rounded-md text-left transition-all border relative flex flex-col justify-between ${
                    selectedRole === 'ADMIN'
                      ? 'border-[#0f172a] dark:border-[#dae2fd] bg-[#f8dd98]/30 dark:bg-[#1e293b] shadow-xs ring-1 ring-[#0f172a] dark:ring-[#dae2fd]'
                      : 'border-[#c6c6cd] dark:border-[#45464d] bg-[#ffffff] dark:bg-[#1a1b1e] hover:border-[#0f172a]/50 dark:hover:border-[#dae2fd]/50 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="material-symbols-outlined text-[24px] text-[#6f5c24] dark:text-[#fbe09b]">
                      admin_panel_settings
                    </span>
                    {selectedRole === 'ADMIN' && (
                      <span className="material-symbols-outlined text-[16px] text-[#6f5c24] dark:text-[#fbe09b]">
                        check_circle
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-body-md text-sm font-bold text-[#0f172a] dark:text-[#dae2fd] leading-tight">
                      Admin / Ombuds
                    </p>
                    <p className="font-metadata text-[10px] text-[#45464d] dark:text-[#c6c6cd] mt-0.5 leading-snug">
                      Intake triage, audits & compliance
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* USN / Officer ID Input */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="institutional-id"
                className="font-label-caps text-xs text-[#45464d] dark:text-[#c6c6cd] uppercase tracking-widest"
              >
                {selectedRole === 'ADMIN' ? 'OFFICER ID / ADMIN EMAIL' : 'UNIVERSITY SEAT NUMBER (USN) / STUDENT ID'}
              </label>
              <input
                id="institutional-id"
                type="text"
                value={usn}
                onChange={(e) => setUsn(e.target.value)}
                placeholder={selectedRole === 'ADMIN' ? 'ADMIN-OMBUDS-01' : '1AH25AI022'}
                required
                className="font-body-lg text-base text-[#1c1c1a] dark:text-[#e2e2e5] bg-transparent border-0 border-b border-[#c6c6cd] dark:border-[#45464d] focus:border-[#0f172a] dark:focus:border-[#bec6e0] focus:ring-0 px-0 py-2 transition-colors duration-200 w-full placeholder:text-[#76777d]/60"
              />
            </div>

            {/* Password Input */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-end">
                <label
                  htmlFor="password"
                  className="font-label-caps text-xs text-[#45464d] dark:text-[#c6c6cd] uppercase tracking-widest"
                >
                  PASSWORD
                </label>
                <a
                  href="#forgot"
                  onClick={(e) => {
                    e.preventDefault();
                    alert("A password reset link has been dispatched to your institutional email on file.");
                  }}
                  className="font-metadata text-xs text-[#45464d] dark:text-[#c6c6cd] hover:text-[#0f172a] dark:hover:text-[#dae2fd] transition-colors underline decoration-[#c6c6cd] underline-offset-4"
                >
                  Forgot Password?
                </a>
              </div>
              <div className="relative w-full">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="font-body-lg text-base text-[#1c1c1a] dark:text-[#e2e2e5] bg-transparent border-0 border-b border-[#c6c6cd] dark:border-[#45464d] focus:border-[#0f172a] dark:focus:border-[#bec6e0] focus:ring-0 px-0 py-2 pr-10 transition-colors duration-200 w-full"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-[#76777d] hover:text-[#0f172a] dark:hover:text-[#dae2fd] p-1"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[#c6c6cd] text-[#0f172a] focus:ring-[#0f172a] dark:bg-[#1e1f23]"
                />
                <span className="font-metadata text-xs text-[#45464d] dark:text-[#c6c6cd]">
                  Keep terminal session authorized for 30 days
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] py-3.5 px-6 rounded font-label-caps text-xs uppercase tracking-widest hover:opacity-90 active:scale-[0.99] transition-all flex items-center justify-center space-x-2 shadow-sm disabled:opacity-50"
            >
              {isLoading ? (
                <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <>
                  <span>SIGN IN AS {selectedRole}</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </>
              )}
            </button>

            {/* Quick Demo Logins */}
            <div className="pt-2 border-t border-[#c6c6cd]/40 dark:border-[#45464d]/40">
              <p className="font-label-caps text-[10px] uppercase tracking-wider text-[#76777d] mb-2 text-center">
                Instant Evaluation Credentials
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickDemo('student')}
                  className={`px-3 py-2 rounded text-xs font-label-caps uppercase transition-all border ${
                    selectedRole === 'STUDENT'
                      ? 'bg-[#0f172a] text-[#ffffff] dark:bg-[#dae2fd] dark:text-[#131b2e] border-transparent font-bold'
                      : 'bg-[#f0edea] dark:bg-[#1e293b] text-[#0f172a] dark:text-[#dae2fd] border-[#c6c6cd]/60 hover:bg-[#eae8e5]'
                  }`}
                >
                  Scholar Demo
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('admin')}
                  className={`px-3 py-2 rounded text-xs font-label-caps uppercase transition-all border ${
                    selectedRole === 'ADMIN'
                      ? 'bg-[#6f5c24] text-[#ffffff] dark:bg-[#fbe09b] dark:text-[#241a00] border-transparent font-bold'
                      : 'bg-[#f0edea] dark:bg-[#1e293b] text-[#6f5c24] dark:text-[#fbe09b] border-[#c6c6cd]/60 hover:bg-[#eae8e5]'
                  }`}
                >
                  Ombuds Admin Demo
                </button>
              </div>
            </div>

            {/* Sign Up Link */}
            <div className="text-center pt-1">
              <p className="font-body-md text-xs text-[#45464d] dark:text-[#c6c6cd]">
                First time accessing the portal?{' '}
                <Link
                  to="/signup"
                  className="text-[#0f172a] dark:text-[#dae2fd] font-semibold underline decoration-[#c6c6cd] hover:decoration-current underline-offset-4"
                >
                  Create Academic Account
                </Link>
              </p>
            </div>
          </form>
        </section>

        {/* Right Column: Editorial Hero & Academic Artwork */}
        <section className="hidden md:flex md:w-7/12 bg-[#131b2e] text-[#dae2fd] flex-col justify-between p-12 lg:p-16 relative overflow-hidden border-l border-[#c6c6cd]/20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,224,155,0.15),transparent_60%)] pointer-events-none"></div>

          {/* Top Quote / Notice */}
          <div className="relative z-10 flex justify-between items-start">
            <span className="font-label-caps text-xs uppercase tracking-widest text-[#fbe09b] border border-[#fbe09b]/30 px-3 py-1 rounded">
              Academic Charter § 2024
            </span>
            <span className="material-symbols-outlined text-[#7c839b] text-[28px]">
              verified_user
            </span>
          </div>

          {/* Middle Editorial Content */}
          <div className="relative z-10 my-auto max-w-xl">
            <blockquote className="font-headline-xl text-3xl lg:text-4xl text-[#dae2fd] leading-snug mb-6 font-normal">
              “Every scholar is entitled to procedural fairness, transparent evaluation rubrics, and confidential grievance redressal without fear of institutional reprisal.”
            </blockquote>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-0.5 bg-[#fbe09b]"></div>
              <p className="font-label-caps text-xs uppercase tracking-widest text-[#bec6e0]">
                Institutional Ombudsperson Charter
              </p>
            </div>
          </div>

          {/* Footer Metrics Banner */}
          <div className="relative z-10 grid grid-cols-3 gap-6 pt-8 border-t border-[#dae2fd]/10">
            <div>
              <p className="font-headline-lg text-2xl font-bold text-[#ffffff]">100%</p>
              <p className="font-metadata text-xs text-[#bec6e0] mt-0.5">Confidential Intake</p>
            </div>
            <div>
              <p className="font-headline-lg text-2xl font-bold text-[#ffffff]">48 Hrs</p>
              <p className="font-metadata text-xs text-[#bec6e0] mt-0.5">Response Guarantee</p>
            </div>
            <div>
              <p className="font-headline-lg text-2xl font-bold text-[#ffffff]">FERPA</p>
              <p className="font-metadata text-xs text-[#bec6e0] mt-0.5">Privacy Compliant</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
