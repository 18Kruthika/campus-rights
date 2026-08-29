import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const Header = ({ onSearch }) => {
  const { user, isDarkMode, toggleTheme, notifications, markAllNotificationsRead, logout, isSupabaseConnected } = useCampusStore();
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

  const handleSignOut = async () => {
    setShowUserMenu(false);
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-64 z-30 h-16 bg-[#fcf9f6]/95 dark:bg-[#131b2e]/95 backdrop-blur-md border-b border-[#c6c6cd] dark:border-[#45464d] flex justify-between items-center px-4 sm:px-6 md:px-8 transition-colors duration-200 shadow-2xs">
      {/* Title / Logo (Mobile + Desktop) */}
      <div className="flex items-center space-x-3 shrink-0">
        <Link
          to={isAdmin ? "/admin" : "/dashboard"}
          className="font-headline-lg text-lg sm:text-xl font-bold text-[#0f172a] dark:text-[#dae2fd] hover:opacity-90 whitespace-nowrap flex items-center space-x-2"
        >
          <span className="material-symbols-outlined text-[20px] text-blue-500">school</span>
          <span>Smart Campus AI</span>
        </Link>
        <span
          className={`hidden sm:inline-block text-[10px] font-label-caps uppercase px-2.5 py-0.5 rounded-full border whitespace-nowrap ${
            isAdmin
              ? 'bg-[#fbe09b]/50 dark:bg-[#6f5c24]/40 text-[#6f5c24] dark:text-[#fbe09b] border-[#6f5c24]/40 font-bold'
              : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
          }`}
        >
          {isAdmin ? 'Facilities Admin' : 'Scholar Portal'}
        </span>
      </div>

      {/* Center Search Bar */}
      <form onSubmit={handleSearchSubmit} className="relative hidden md:block flex-1 max-w-md mx-4 lg:mx-8">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#76777d] text-[18px]">
          search
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder="Search damage reports, locations, case IDs..."
          className="w-full bg-[#f0edea] dark:bg-[#1e293b] border-none rounded-xl pl-9 pr-4 py-1.5 text-xs text-[#1c1c1a] dark:text-[#e2e2e5] placeholder-[#76777d] focus:ring-2 focus:ring-[#0f172a] dark:focus:ring-[#3b82f6] transition-all"
        />
      </form>

      {/* Right Action Icons */}
      <div className="flex items-center space-x-2 sm:space-x-4">
        {/* Backend Status Chip */}
        <span
          className={`hidden lg:inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-label-caps uppercase border ${
            isSupabaseConnected
              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
              : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
          }`}
          title={isSupabaseConnected ? "Connected to Supabase PostgreSQL & Auth" : "Running in Resilient Mode"}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>{isSupabaseConnected ? "Supabase Live" : "Smart Sync"}</span>
        </span>

        {/* Dark/Light Mode */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 text-[#76777d] hover:text-[#0f172a] dark:hover:text-[#dae2fd] hover:bg-[#f0edea] dark:hover:bg-[#1e293b] rounded-lg transition-colors"
          title="Toggle Theme"
        >
          <span className="material-symbols-outlined text-[20px]">
            {isDarkMode ? 'light_mode' : 'dark_mode'}
          </span>
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 text-[#76777d] hover:text-[#0f172a] dark:hover:text-[#dae2fd] hover:bg-[#f0edea] dark:hover:bg-[#1e293b] rounded-lg transition-colors relative"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#131b2e] rounded-2xl shadow-xl border border-[#c6c6cd]/60 dark:border-[#45464d]/60 p-4 space-y-3 z-50">
              <div className="flex justify-between items-center border-b border-[#c6c6cd]/40 dark:border-[#45464d]/40 pb-2">
                <span className="text-xs font-bold text-[#0f172a] dark:text-white">Campus Alerts</span>
                <button
                  onClick={markAllNotificationsRead}
                  className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Mark read
                </button>
              </div>
              <div className="max-h-60 overflow-y-auto space-y-2 text-xs">
                {notifications.map(n => (
                  <div key={n.id} className="p-2.5 rounded-lg bg-[#f8fafc] dark:bg-[#0f172a]/60 border border-[#c6c6cd]/30 dark:border-[#45464d]/30">
                    <div className="font-semibold text-[#0f172a] dark:text-white">{n.title}</div>
                    <div className="text-gray-500 dark:text-gray-300 text-[11px] mt-0.5">{n.message}</div>
                    <div className="text-[9px] text-gray-400 mt-1">{n.time}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-[#f0edea] dark:hover:bg-[#1e293b] transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-[#0f172a] dark:bg-[#3b82f6] text-white flex items-center justify-center font-bold text-xs">
              {user.name?.charAt(0) || 'U'}
            </div>
            <span className="hidden sm:inline text-xs font-semibold text-[#0f172a] dark:text-white">
              {user.name}
            </span>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-[#131b2e] rounded-2xl shadow-xl border border-[#c6c6cd]/60 dark:border-[#45464d]/60 p-2 space-y-1 z-50 text-xs">
              <div className="p-2 border-b border-[#c6c6cd]/40 dark:border-[#45464d]/40">
                <div className="font-bold text-[#0f172a] dark:text-white">{user.name}</div>
                <div className="text-[11px] text-gray-500 truncate">{user.email}</div>
              </div>
              <Link
                to="/profile"
                onClick={() => setShowUserMenu(false)}
                className="block px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Profile & Settings
              </Link>
              <Link
                to="/"
                onClick={() => setShowUserMenu(false)}
                className="block px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Landing Page
              </Link>
              <button
                onClick={handleSignOut}
                className="w-full text-left px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
