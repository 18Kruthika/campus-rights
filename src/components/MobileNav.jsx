import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const MobileNav = () => {
  const { user } = useCampusStore();

  if (!user) return null;

  const isStudent = user.role === 'STUDENT';
  const isAdmin = user.role === 'ADMIN';

  const studentItems = [
    { to: "/dashboard", icon: "home", label: "Home" },
    { to: "/complaints", icon: "description", label: "Reports" },
    { to: "/report", icon: "add_circle", label: "File", isHighlight: true },
    { to: "/ai-assistant", icon: "chat_bubble", label: "AI Advisor" },
    { to: "/profile", icon: "person", label: "Profile" },
  ];

  const adminItems = [
    { to: "/admin", icon: "admin_panel_settings", label: "Admin" },
    { to: "/history", icon: "gavel", label: "Case Triage" },
    { to: "/ai-assistant", icon: "chat_bubble", label: "Advisor" },
    { to: "/profile", icon: "person", label: "Profile" },
  ];

  const items = isAdmin ? adminItems : studentItems;

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-2 bg-[#fcf9f6] dark:bg-[#131b2e] border-t border-[#c6c6cd] dark:border-[#45464d] shadow-lg">
      {items.map((item) => {
        if (item.isHighlight) {
          return (
            <Link
              key={item.to}
              to={item.to}
              className="flex flex-col items-center justify-center -mt-5 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] rounded-full w-12 h-12 shadow-md hover:scale-105 active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-[24px]">{item.icon}</span>
            </Link>
          );
        }

        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center px-2 py-1 rounded-md transition-colors ${
                isActive
                  ? 'text-[#6f5c24] dark:text-[#fbe09b] font-bold'
                  : 'text-[#45464d] dark:text-[#bec6e0]'
              }`
            }
          >
            <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
            <span className="font-label-caps text-[9px] uppercase tracking-wider mt-0.5">
              {item.label}
            </span>
          </NavLink>
        );
      })}
    </nav>
  );
};
