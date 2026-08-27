import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { ConsultationModal } from './ConsultationModal';

export const Layout = () => {
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#fcf9f6] dark:bg-[#121316] text-[#1c1c1a] dark:text-[#e2e2e5] flex flex-col selection:bg-[#f8dd98] selection:text-[#746128] transition-colors duration-200">
      {/* SideNavBar for Desktop (Fixed Left 16rem / 256px) */}
      <Sidebar />

      {/* Main Container offset by sidebar on lg viewports */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0 w-full">
        {/* Top Header */}
        <Header />

        {/* Main Content Area filling available space */}
        <main className="flex-1 pt-16 pb-24 lg:pb-12 px-4 sm:px-6 md:px-8 lg:px-10 w-full min-w-0 max-w-7xl mx-auto">
          <Outlet context={{ openConsultation: () => setIsConsultationOpen(true) }} />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav />

      {/* Shared Consultation Booking Modal */}
      <ConsultationModal
        isOpen={isConsultationOpen}
        onClose={() => setIsConsultationOpen(false)}
      />
    </div>
  );
};
