import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const Sidebar = () => {
  const { user } = useCampusStore();

  if (!user) return null;

  const isStudent = user.role === 'STUDENT';
  const isAdmin = user.role === 'ADMIN';

  // Role-specific navigation items
  const studentNavItems = [
    { to: "/dashboard", icon: "dashboard", label: "Dashboard" },
    { to: "/complaints", icon: "gavel", label: "My Grievances" },
    { to: "/ai-assistant", icon: "smart_toy", label: "AI Rights Advisor" },
    { to: "/history", icon: "history", label: "Case History" },
    { to: "/profile", icon: "account_circle", label: "Student Profile" }
  ];

  const adminNavItems = [
    { to: "/admin", icon: "admin_panel_settings", label: "Admin Oversight", badge: "OFFICER" },
    { to: "/history", icon: "gavel", label: "Case Registry & Audits" },
    { to: "/ai-assistant", icon: "smart_toy", label: "Rights Advisor" },
    { to: "/profile", icon: "account_circle", label: "Officer Profile" }
  ];

  const navItems = isAdmin ? adminNavItems : studentNavItems;

  return (
    <nav className="hidden lg:flex flex-col fixed left-0 top-0 h-screen w-64 py-8 bg-[#f6f3f0] dark:bg-[#131b2e] border-r border-[#c6c6cd] dark:border-[#45464d] z-40 transition-all duration-300">
      {/* Brand Header */}
      <div className="px-6 mb-8 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-full bg-[#0f172a] text-[#ffffff] flex items-center justify-center border border-[#c6c6cd] dark:border-[#76777d] shadow-sm shrink-0">
          <span className="material-symbols-outlined text-[22px]">account_balance</span>
        </div>
        <div>
          <h1 className="font-headline-lg text-[18px] leading-tight font-bold text-[#0f172a] dark:text-[#dae2fd]">
            Campus Rights
          </h1>
          <p className="font-label-caps text-[10px] uppercase tracking-wider text-[#45464d] dark:text-[#7c839b]">
            {isAdmin ? 'Oversight Directorate' : 'Scholar Portal'}
          </p>
        </div>
      </div>

      {/* Primary Action Button: Shown exclusively for Students */}
      {isStudent && (
        <div className="px-6 mb-8">
          <Link
            to="/report"
            className="w-full bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] py-3 px-4 rounded font-label-caps text-xs tracking-widest hover:opacity-90 transition-all flex items-center justify-center space-x-2 shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>REPORT INCIDENT</span>
          </Link>
        </div>
      )}

      {/* Admin Quick Action Button: Shown for Admin */}
      {isAdmin && (
        <div className="px-6 mb-8">
          <Link
            to="/admin"
            className="w-full bg-[#6f5c24] dark:bg-[#fbe09b] text-[#ffffff] dark:text-[#241a00] py-3 px-4 rounded font-label-caps text-xs tracking-widest hover:opacity-90 transition-all flex items-center justify-center space-x-2 shadow-sm font-bold"
          >
            <span className="material-symbols-outlined text-[18px]">shield</span>
            <span>CASE TRIAGE DESK</span>
          </Link>
        </div>
      )}

      {/* Navigation Links */}
      <div className="flex-1 px-4 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-md transition-all duration-200 ${
                isActive
                  ? 'bg-[#f8dd98] dark:bg-[#6f5c24] text-[#746128] dark:text-[#fbe09b] font-bold shadow-xs'
                  : 'text-[#45464d] dark:text-[#bec6e0] hover:bg-[#eae8e5] dark:hover:bg-[#1e293b]'
              }`
            }
          >
            <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
            <span className="font-label-caps text-xs tracking-wider uppercase">{item.label}</span>
            {item.badge && (
              <span className="ml-auto text-[9px] font-bold bg-[#131b2e] text-[#dae2fd] dark:bg-[#fbe09b] dark:text-[#241a00] px-1.5 py-0.5 rounded">
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </div>

      {/* Footer Info / Help Center */}
      <div className="px-4 mt-auto pt-4 border-t border-[#c6c6cd]/40 dark:border-[#45464d]/40">
        <Link
          to="/ai-assistant"
          className="flex items-center space-x-3 px-4 py-2.5 rounded-md text-[#45464d] dark:text-[#bec6e0] hover:bg-[#eae8e5] dark:hover:bg-[#1e293b] transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">help_outline</span>
          <span className="font-label-caps text-xs tracking-wider uppercase">Rights Handbook</span>
        </Link>

        {/* Current user badge */}
        <div className="mt-3 px-4 py-2.5 bg-[#eae8e5] dark:bg-[#1a233a] rounded-md flex items-center space-x-3">
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="w-7 h-7 rounded-full object-cover border border-[#c6c6cd]"
          />
          <div className="overflow-hidden">
            <p className="font-metadata text-xs font-semibold text-[#0f172a] dark:text-[#dae2fd] truncate">
              {user.name}
            </p>
            <p className="font-label-caps text-[9px] text-[#45464d] dark:text-[#7c839b] truncate">
              {isAdmin ? `OFFICER: ${user.usn}` : `USN: ${user.usn}`}
            </p>
          </div>
        </div>
      </div>
    </nav>
  );
};
