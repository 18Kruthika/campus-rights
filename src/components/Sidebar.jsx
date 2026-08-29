import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const Sidebar = () => {
  const { user } = useCampusStore();

  if (!user) return null;

  const isStudent = user.role === 'STUDENT';
  const isAdmin = user.role === 'ADMIN';

  const studentNavItems = [
    { to: "/dashboard", icon: "dashboard", label: "Dashboard" },
    { to: "/report", icon: "add_photo_alternate", label: "Report Damage & Grievance" },
    { to: "/history", icon: "history", label: "Grievance History" },
    { to: "/ai-assistant", icon: "smart_toy", label: "Campus AI Advisor" },
    { to: "/profile", icon: "account_circle", label: "Student Profile" }
  ];

  const adminNavItems = [
    { to: "/admin", icon: "admin_panel_settings", label: "Admin Oversight", badge: "OFFICER" },
    { to: "/history", icon: "history", label: "Grievance Registry" },
    { to: "/ai-assistant", icon: "smart_toy", label: "AI Advisor" },
    { to: "/profile", icon: "account_circle", label: "Officer Profile" }
  ];

  const navItems = isAdmin ? adminNavItems : studentNavItems;

  return (
    <nav className="hidden lg:flex flex-col fixed left-0 top-0 h-screen w-64 py-8 bg-[#f6f3f0] dark:bg-[#131b2e] border-r border-[#c6c6cd] dark:border-[#45464d] z-40 transition-all duration-300">
      {/* Brand Header */}
      <div className="px-6 mb-8 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0f172a] to-[#334155] dark:from-[#3b82f6] dark:to-[#60a5fa] text-white flex items-center justify-center shadow-md shrink-0">
          <span className="material-symbols-outlined text-[24px]">school</span>
        </div>
        <div>
          <h1 className="font-headline-lg text-[16px] leading-tight font-bold text-[#0f172a] dark:text-[#dae2fd]">
            Smart Campus AI
          </h1>
          <p className="text-[10px] font-label-caps uppercase tracking-wider text-[#6f5c24] dark:text-[#93c5fd]">
            {isAdmin ? 'Facilities Directorate' : 'Grievance Redressal'}
          </p>
        </div>
      </div>

      {/* Primary Action Button: Shown for Students */}
      {isStudent && (
        <div className="px-6 mb-6">
          <Link
            to="/report"
            className="w-full bg-[#0f172a] dark:bg-[#3b82f6] text-white py-3 px-4 rounded-xl text-xs font-label-caps tracking-widest hover:opacity-90 transition-all flex items-center justify-center space-x-2 shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            <span>REPORT DAMAGE</span>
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
              `flex items-center space-x-3 px-4 py-2.5 rounded-xl text-xs font-medium transition-all ${
                isActive
                  ? 'bg-white dark:bg-[#1a233a] text-[#0f172a] dark:text-white shadow-xs font-bold'
                  : 'text-[#76777d] hover:text-[#0f172a] dark:hover:text-white hover:bg-white/50 dark:hover:bg-[#1a233a]/50'
              }`
            }
          >
            <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
            <span className="flex-1">{item.label}</span>
            {item.badge && (
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </div>

      {/* Public Landing Link Footer */}
      <div className="px-6 pt-4 border-t border-[#c6c6cd]/40 dark:border-[#45464d]/40 space-y-2">
        <Link
          to="/"
          className="text-xs text-gray-500 hover:text-blue-500 flex items-center space-x-2"
        >
          <span className="material-symbols-outlined text-[16px]">public</span>
          <span>Public Portal Home</span>
        </Link>
      </div>
    </nav>
  );
};
