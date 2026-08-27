import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const Header = ({ onSearch }) => {
  const { user, isDarkMode, toggleTheme, notifications, markAllNotificationsRead, logout } = useCampusStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  if (!user) return null;

  const isAdmin = user.role === 'ADMIN';
  const unreadCount = notifications.filter(n => !n.read).length;

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (onSearch) onSearch(val);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/history?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleSignOut = () => {
    setShowUserMenu(false);
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-64 z-30 h-16 bg-[#fcf9f6] dark:bg-[#131b2e] border-b border-[#c6c6cd] dark:border-[#45464d] flex justify-between items-center px-4 sm:px-6 md:px-8 transition-colors duration-200 shadow-2xs">
      {/* Title / Logo (Mobile + Desktop) */}
      <div className="flex items-center space-x-3 shrink-0">
        <Link
          to={isAdmin ? "/admin" : "/dashboard"}
          className="font-headline-lg text-lg sm:text-xl md:text-2xl font-bold text-[#0f172a] dark:text-[#dae2fd] hover:opacity-90 whitespace-nowrap"
        >
          Campus Rights
        </Link>
        <span
          className={`hidden sm:inline-block text-[11px] font-label-caps uppercase px-2.5 py-0.5 rounded border whitespace-nowrap ${
            isAdmin
              ? 'bg-[#fbe09b]/50 dark:bg-[#6f5c24]/40 text-[#6f5c24] dark:text-[#fbe09b] border-[#6f5c24]/40 font-bold'
              : 'bg-[#f0edea] dark:bg-[#1e293b] text-[#45464d] dark:text-[#7c839b] border-[#c6c6cd]/50'
          }`}
        >
          {isAdmin ? 'Institutional Oversight Officer' : 'Scholar Portal'}
        </span>
      </div>

      {/* Center Search Bar - Fluid width */}
      <form onSubmit={handleSearchSubmit} className="relative hidden md:block flex-1 max-w-md mx-4 lg:mx-8">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#76777d] text-[18px]">
          search
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder={isAdmin ? "Search complaints, case IDs, parties..." : "Search records, policies, cases..."}
          className="w-full pl-10 pr-4 py-1.5 bg-[#f0edea] dark:bg-[#1e293b] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm font-body-md text-[#1c1c1a] dark:text-[#e2e2e5] placeholder:text-[#76777d] focus:outline-none focus:border-[#0f172a] dark:focus:border-[#bec6e0] transition-all"
        />
      </form>

      {/* Right Action Icons */}
      <div className="flex items-center space-x-1.5 sm:space-x-3 shrink-0">
        {/* Prominent Theme Toggle Button (Light ☀️ / Dark 🌙) */}
        <button
          onClick={toggleTheme}
          title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          aria-label={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-md border border-[#c6c6cd] dark:border-[#45464d] bg-[#f0edea] dark:bg-[#1e293b] text-[#0f172a] dark:text-[#dae2fd] hover:bg-[#eae8e5] dark:hover:bg-[#292a2e] active:scale-95 transition-all group"
        >
          <span className="text-base leading-none transition-transform group-hover:rotate-12">
            {isDarkMode ? '☀️' : '🌙'}
          </span>
          <span className="hidden sm:inline-block font-label-caps text-[11px] uppercase tracking-wider font-semibold">
            {isDarkMode ? 'Light' : 'Dark'}
          </span>
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            aria-label="Notifications"
            className="text-[#45464d] dark:text-[#bec6e0] hover:bg-[#f0edea] dark:hover:bg-[#1e293b] p-2 rounded-full relative transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-[#ba1a1a] rounded-full ring-2 ring-[#fcf9f6] dark:ring-[#131b2e]"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-4 py-2 border-b border-[#c6c6cd]/40 dark:border-[#45464d]/40 flex justify-between items-center">
                <h4 className="font-label-caps text-xs uppercase tracking-wider text-[#0f172a] dark:text-[#dae2fd]">
                  Institutional Notices
                </h4>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-[11px] font-metadata text-[#6f5c24] dark:text-[#fbe09b] hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#c6c6cd]/20 dark:divide-[#45464d]/20">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3.5 hover:bg-[#f6f3f0] dark:hover:bg-[#292a2e] transition-colors ${
                      !n.read ? 'bg-[#fcf9f6] dark:bg-[#1a1b1e]' : ''
                    }`}
                  >
                    <div className="flex items-start space-x-2.5">
                      <span className="material-symbols-outlined text-[18px] text-[#6f5c24] dark:text-[#fbe09b] mt-0.5">
                        {n.type === 'hearing' ? 'event' : n.type === 'message' ? 'mail' : 'info'}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-body-md text-xs font-semibold text-[#0f172a] dark:text-[#e2e2e5]">
                          {n.title}
                        </p>
                        <p className="font-metadata text-xs text-[#45464d] dark:text-[#c6c6cd] mt-0.5 leading-relaxed">
                          {n.message}
                        </p>
                        <span className="font-metadata text-[10px] text-[#76777d] mt-1 block">
                          {n.time}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar Menu */}
        <div className="relative">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
            }}
            className="flex items-center space-x-2 text-[#45464d] dark:text-[#bec6e0] hover:bg-[#f0edea] dark:hover:bg-[#1e293b] p-1.5 rounded-full transition-colors"
          >
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="w-7 h-7 rounded-full object-cover border border-[#c6c6cd]"
            />
            <span className="hidden xl:inline-block font-metadata text-xs text-[#0f172a] dark:text-[#dae2fd]">
              {user.name}
            </span>
            <span className="material-symbols-outlined text-[16px]">expand_more</span>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-4 py-2 border-b border-[#c6c6cd]/40 dark:border-[#45464d]/40">
                <p className="font-body-md text-sm font-semibold text-[#0f172a] dark:text-[#dae2fd]">
                  {user.name}
                </p>
                <p className="font-metadata text-xs text-[#76777d] truncate">{user.email}</p>
                <span className="inline-block mt-1 text-[10px] font-label-caps uppercase bg-[#f0edea] dark:bg-[#292a2e] px-1.5 py-0.5 rounded text-[#45464d] dark:text-[#c6c6cd]">
                  {isAdmin ? `OFFICER: ${user.usn}` : `USN: ${user.usn}`}
                </span>
              </div>
              <div className="py-1">
                {isAdmin ? (
                  <>
                    <Link
                      to="/admin"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center space-x-2.5 px-4 py-2 text-xs font-body-md text-[#45464d] dark:text-[#e2e2e5] hover:bg-[#f6f3f0] dark:hover:bg-[#292a2e]"
                    >
                      <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
                      <span>Admin Triage View</span>
                    </Link>
                    <Link
                      to="/history"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center space-x-2.5 px-4 py-2 text-xs font-body-md text-[#45464d] dark:text-[#e2e2e5] hover:bg-[#f6f3f0] dark:hover:bg-[#292a2e]"
                    >
                      <span className="material-symbols-outlined text-[18px]">gavel</span>
                      <span>Case Registry & Audits</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/profile"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center space-x-2.5 px-4 py-2 text-xs font-body-md text-[#45464d] dark:text-[#e2e2e5] hover:bg-[#f6f3f0] dark:hover:bg-[#292a2e]"
                    >
                      <span className="material-symbols-outlined text-[18px]">badge</span>
                      <span>Academic Profile</span>
                    </Link>
                    <Link
                      to="/complaints"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center space-x-2.5 px-4 py-2 text-xs font-body-md text-[#45464d] dark:text-[#e2e2e5] hover:bg-[#f6f3f0] dark:hover:bg-[#292a2e]"
                    >
                      <span className="material-symbols-outlined text-[18px]">history</span>
                      <span>My Grievance History</span>
                    </Link>
                  </>
                )}
              </div>
              <div className="border-t border-[#c6c6cd]/40 dark:border-[#45464d]/40 pt-1">
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center space-x-2.5 px-4 py-2 text-xs font-body-md text-[#ba1a1a] hover:bg-[#ffdad6]/40 dark:hover:bg-[#ba1a1a]/20 text-left"
                >
                  <span className="material-symbols-outlined text-[18px]">logout</span>
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
