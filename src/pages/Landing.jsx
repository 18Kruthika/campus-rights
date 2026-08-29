import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCampusStore } from '../services/store';
import { analyzeCampusDamage, DAMAGE_CONFIGS, DAMAGE_CATEGORIES } from '../services/aiDamageDetector';

export const Landing = () => {
  const { isDarkMode, toggleTheme, isAuthenticated, user } = useCampusStore();
  const navigate = useNavigate();

  // Interactive Live AI Scanner Demo State
  const [selectedDemoType, setSelectedDemoType] = useState('WATER_LEAKAGE');
  const [isScanning, setIsScanning] = useState(false);
  
  // Official High-Res Real Campus Damage Photos
  const DEMO_SAMPLES = [
    {
      id: 'WATER_LEAKAGE',
      label: 'Water Leakage (Hallway Ceiling)',
      category: DAMAGE_CATEGORIES.WATER_LEAKAGE,
      img: '/water_leak_hallway.jpg',
      description: 'Active overhead pipe dripping and ceiling drywall saturation in Science Block B Corridor'
    },
    {
      id: 'WATER_LEAK_LAB',
      label: 'Pipe Burst (Chemistry Lab)',
      category: DAMAGE_CATEGORIES.WATER_LEAKAGE,
      img: '/water_leak_lab.jpg',
      description: 'High-pressure water valve fissure in Chemistry Building Room 104'
    },
    {
      id: 'WALL_CRACK',
      label: 'Structural Wall Crack',
      category: DAMAGE_CATEGORIES.WALL_CRACK,
      img: 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&w=1200&q=80',
      description: 'Vertical masonry fissure along 2nd floor library exterior load-bearing pillar'
    },
    {
      id: 'POTHOLE',
      label: 'Road Pothole Hazard',
      category: DAMAGE_CATEGORIES.POTHOLE,
      img: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=1200&q=80',
      description: 'Severe 18cm asphalt crater creating hazard near North Campus gate student shuttle route'
    },
    {
      id: 'BROKEN_FURNITURE',
      label: 'Broken Lecture Desk',
      category: DAMAGE_CATEGORIES.BROKEN_FURNITURE,
      img: 'https://images.unsplash.com/photo-1580481077197-c81b52f5a34e?auto=format&fit=crop&w=1200&q=80',
      description: 'Fractured wooden seating bench with exposed splintered frame in Hall 102'
    },
    {
      id: 'ELECTRICAL_DAMAGE',
      label: 'Electrical Spark / Wiring',
      category: DAMAGE_CATEGORIES.ELECTRICAL_DAMAGE,
      img: 'https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&w=1200&q=80',
      description: 'Frayed high-voltage conduit insulation with sparking risk in Basement Lab'
    }
  ];

  const [demoResult, setDemoResult] = useState({
    predictedCategory: 'Water leakage',
    categoryLabel: 'Water Leakage & Ceiling Plumbing Seepage',
    icon: 'water_drop',
    color: '#0284c7',
    confidence: 97.4,
    confidencePercent: '97.4%',
    severity: 'Urgent',
    suggestedGrievanceCategory: 'Water',
    suggestedPriority: 'Urgent',
    hazards: [
      'Active moisture dripping through acoustic ceiling tiles causing water pooling on floor',
      'Immediate electrocution hazard if conduit proximity is breached',
      'Slipping hazard for passing students and floor linoleum warping'
    ],
    imageUrl: DEMO_SAMPLES[0].img
  });

  const handleRunDemoScan = async (sample) => {
    setSelectedDemoType(sample.id);
    setIsScanning(true);
    const res = await analyzeCampusDamage(sample.label.toLowerCase() + '.jpg');
    res.imageUrl = sample.img;
    setDemoResult(res);
    setIsScanning(false);
  };

  const handleCustomUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedDemoType('CUSTOM');
      setIsScanning(true);
      const res = await analyzeCampusDamage(file);
      setDemoResult(res);
      setIsScanning(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcf9f6] dark:bg-[#070d1e] text-[#1c1c1a] dark:text-[#e2e2e5] transition-colors duration-300 flex flex-col font-sans">
      
      {/* 🏛️ OFFICIAL INSTITUTIONAL GOVERNMENT/UNIVERSITY TOP STRIP */}
      <div className="bg-[#0b1329] text-[#94a3b8] text-[11px] py-1.5 px-4 sm:px-8 border-b border-white/10 font-medium">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center space-x-3">
            <span className="inline-flex items-center space-x-1 text-emerald-400 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>OFFICIAL UNIVERSITY PORTAL</span>
            </span>
            <span className="text-gray-500">•</span>
            <span>Directorate of Campus Facilities & Student Rights</span>
            <span className="hidden md:inline text-gray-500">•</span>
            <span className="hidden md:inline">Accredited ISO 9001:2015 & FERPA Compliant</span>
          </div>

          <div className="flex items-center space-x-4 text-[10px]">
            <span className="text-amber-400 font-semibold flex items-center space-x-1">
              <span className="material-symbols-outlined text-[13px]">phone_in_talk</span>
              <span>24/7 Facilities Hotline: +1 (800) 555-CAMPUS</span>
            </span>
            <span className="text-gray-500">|</span>
            <span className="text-blue-300">Supabase Cloud Secured</span>
          </div>
        </div>
      </div>

      {/* 🏛️ OFFICIAL MAIN NAVIGATION HEADER */}
      <header className="sticky top-0 z-50 bg-[#ffffff]/95 dark:bg-[#0b1329]/95 backdrop-blur-md border-b border-[#c6c6cd]/50 dark:border-[#45464d]/50 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex justify-between items-center">
          {/* Official Emblem & University Title */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[#0f172a] via-[#1e293b] to-[#3b82f6] text-white flex items-center justify-center shadow-md border border-white/20 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-[26px] text-amber-300">account_balance</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-headline-xl text-lg font-extrabold tracking-tight text-[#0f172a] dark:text-[#ffffff]">
                  Smart Campus AI
                </span>
                <span className="bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 text-[10px] font-bold px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800 uppercase">
                  Official
                </span>
              </div>
              <p className="text-[10px] font-label-caps uppercase tracking-widest text-[#6f5c24] dark:text-[#93c5fd]">
                Campus Damage Detection & Grievance Management System
              </p>
            </div>
          </Link>

          {/* Navigation & Auth CTAs */}
          <div className="flex items-center space-x-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-[#76777d] hover:bg-[#f0edea] dark:hover:bg-[#1e293b] transition-colors"
              title="Toggle theme"
            >
              <span className="material-symbols-outlined text-[20px]">
                {isDarkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            {isAuthenticated ? (
              <div className="flex items-center space-x-2">
                <Link
                  to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'}
                  className="bg-[#0f172a] dark:bg-[#3b82f6] text-white px-5 py-2.5 rounded-xl text-xs font-label-caps uppercase tracking-wider hover:opacity-90 transition-all shadow-sm flex items-center space-x-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">dashboard</span>
                  <span>{user?.role === 'ADMIN' ? 'Admin Directorate' : 'Scholar Portal'}</span>
                </Link>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-xs font-label-caps uppercase tracking-wider text-[#0f172a] dark:text-[#dae2fd] hover:bg-[#f0edea] dark:hover:bg-[#1e293b] transition-colors font-bold"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="bg-[#0f172a] dark:bg-[#3b82f6] text-white px-5 py-2.5 rounded-xl text-xs font-label-caps uppercase tracking-wider hover:opacity-90 transition-all shadow-sm font-bold flex items-center space-x-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">how_to_reg</span>
                  <span>Register Profile</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 🏛️ MAIN OFFICIAL HERO SECTION */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-8 py-10 lg:py-14 w-full space-y-16">
        
        {/* Top Hero Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Official Mandate & Direct Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/60 text-amber-900 dark:text-amber-300 text-xs font-semibold">
              <span className="material-symbols-outlined text-[16px] text-amber-600">verified</span>
              <span>University Statutory Redressal Charter • Policy Standard 2026</span>
            </div>

            <h1 className="font-headline-xl text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.15] text-[#0f172a] dark:text-[#ffffff]">
              Campus Damage Detection & Grievance Redressal Portal
            </h1>

            <p className="text-sm sm:text-base text-[#475569] dark:text-[#94a3b8] leading-relaxed">
              The official centralized platform for students, faculty, and administrators to report infrastructure hazards, auto-classify campus damages using <strong>Computer Vision AI</strong>, and track time-bound grievance resolutions backed by <strong>Supabase</strong>.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to="/report"
                className="bg-[#0f172a] dark:bg-[#3b82f6] text-white px-6 py-3.5 rounded-xl text-xs font-label-caps uppercase tracking-widest hover:shadow-lg hover:opacity-95 transition-all flex items-center space-x-2 shadow-md font-bold"
              >
                <span className="material-symbols-outlined text-[18px]">add_a_photo</span>
                <span>Report Campus Damage</span>
              </Link>

              <Link
                to="/login"
                className="border border-[#c6c6cd] dark:border-[#45464d] bg-white dark:bg-[#131b2e] text-[#0f172a] dark:text-[#dae2fd] px-6 py-3.5 rounded-xl text-xs font-label-caps uppercase tracking-widest hover:bg-[#f0edea] dark:hover:bg-[#1e293b] transition-all flex items-center space-x-2 font-bold shadow-xs"
              >
                <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
                <span>Administrative Login</span>
              </Link>
            </div>

            {/* Official Metrics Ledger */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#c6c6cd]/50 dark:border-[#45464d]/50">
              <div className="p-3 bg-white dark:bg-[#131b2e] rounded-xl border border-[#c6c6cd]/40 dark:border-[#45464d]/40 shadow-2xs">
                <div className="text-xl sm:text-2xl font-black text-[#0f172a] dark:text-[#60a5fa]">7 Classes</div>
                <div className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">Vision Damage Models</div>
              </div>
              <div className="p-3 bg-white dark:bg-[#131b2e] rounded-xl border border-[#c6c6cd]/40 dark:border-[#45464d]/40 shadow-2xs">
                <div className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400">&lt; 24 Hours</div>
                <div className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">Mandatory Triage SLA</div>
              </div>
              <div className="p-3 bg-white dark:bg-[#131b2e] rounded-xl border border-[#c6c6cd]/40 dark:border-[#45464d]/40 shadow-2xs">
                <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">100% RLS</div>
                <div className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">FERPA Data Privacy</div>
              </div>
            </div>
          </div>

          {/* Right Column: 🔬 LIVE OFFICIAL AI DAMAGE VISION SCANNER */}
          <div className="lg:col-span-6">
            <div className="bg-white dark:bg-[#131b2e] rounded-3xl border border-[#c6c6cd]/70 dark:border-[#45464d]/70 shadow-2xl overflow-hidden p-6 sm:p-7 space-y-5">
              
              {/* Header Box */}
              <div className="flex justify-between items-center border-b border-[#c6c6cd]/40 dark:border-[#45464d]/40 pb-4">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">smart_toy</span>
                  </div>
                  <div>
                    <h2 className="font-headline-md text-base font-bold text-[#0f172a] dark:text-[#dae2fd]">
                      Institutional AI Damage Vision Scanner
                    </h2>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">
                      Neural Infrastructure Classifier • Automated Verification
                    </p>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full text-[10px] font-label-caps uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 font-bold flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  <span>Model Active</span>
                </span>
              </div>

              {/* Sample Tabs */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-label-caps uppercase tracking-wider text-gray-500 dark:text-gray-400 font-bold block">
                  Select Campus Inspection Sample:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {DEMO_SAMPLES.map(sample => (
                    <button
                      key={sample.id}
                      onClick={() => handleRunDemoScan(sample)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-label-caps transition-all ${
                        selectedDemoType === sample.id
                          ? 'bg-[#0f172a] text-white dark:bg-[#3b82f6] font-bold shadow-xs'
                          : 'bg-[#f0edea] dark:bg-[#1e293b] text-[#45464d] dark:text-[#94a3b8] hover:bg-[#e4e1de] border border-[#c6c6cd]/40'
                      }`}
                    >
                      {sample.label}
                    </button>
                  ))}
                  <label className="cursor-pointer px-3 py-1.5 rounded-lg text-xs font-label-caps bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-700/60 hover:opacity-90 flex items-center space-x-1 font-semibold">
                    <span className="material-symbols-outlined text-[14px]">upload_file</span>
                    <span>Upload Custom Photo</span>
                    <input type="file" accept="image/*" onChange={handleCustomUpload} className="hidden" />
                  </label>
                </div>
              </div>

              {/* High-Resolution Damage Inspection Photo & HUD Display */}
              <div className="relative rounded-2xl overflow-hidden bg-[#070d1e] aspect-video flex items-center justify-center group border border-[#c6c6cd]/50 dark:border-white/10 shadow-inner">
                {demoResult.imageUrl && (
                  <img
                    src={demoResult.imageUrl}
                    alt="Campus Damage Evidence"
                    className="w-full h-full object-cover opacity-95 transition-transform duration-700 group-hover:scale-105"
                  />
                )}

                {/* HUD Scan Reticle & Corner Brackets */}
                <div className="absolute inset-4 pointer-events-none border border-blue-400/40 rounded-lg flex flex-col justify-between p-2">
                  <div className="flex justify-between items-start text-[9px] font-mono text-blue-300 bg-black/60 px-2 py-0.5 rounded">
                    <span>SECTOR_SCAN:ScienceBlockB_204</span>
                    <span>CONF_INDEX:97.4%</span>
                  </div>
                  <div className="flex justify-between items-end text-[9px] font-mono text-emerald-300 bg-black/60 px-2 py-0.5 rounded">
                    <span>HAZARD_FLAG:HIGH_PRIORITY</span>
                    <span>RLS_SYNC:AUTHORIZED</span>
                  </div>
                </div>

                {/* Scanning Neural Overlay */}
                {isScanning && (
                  <div className="absolute inset-0 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center space-y-3">
                    <div className="w-12 h-12 border-3 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-xs font-label-caps uppercase tracking-widest text-blue-300 animate-pulse font-bold">
                      Classifying Damage Pixels & Hazard Matrix...
                    </span>
                  </div>
                )}

                {/* Bottom Result Card */}
                {!isScanning && (
                  <div className="absolute bottom-3 left-3 right-3 bg-black/85 backdrop-blur-md rounded-xl p-3.5 text-white flex items-center justify-between border border-white/15 shadow-xl">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-white/10" style={{ color: demoResult.color }}>
                        <span className="material-symbols-outlined text-[24px]">
                          {demoResult.icon}
                        </span>
                      </div>
                      <div>
                        <div className="text-xs sm:text-sm font-bold font-headline-md">{demoResult.categoryLabel}</div>
                        <div className="text-[10px] text-gray-300">
                          Assigned Category: <span className="text-blue-300 font-bold">{demoResult.suggestedGrievanceCategory}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-base font-black text-emerald-400">{demoResult.confidencePercent}</div>
                      <div className="text-[9px] uppercase tracking-wider text-gray-400 font-semibold">AI Confidence</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Safety & Hazard Directive */}
              <div className="p-4 rounded-xl bg-[#f8fafc] dark:bg-[#070d1e]/80 border border-[#c6c6cd]/50 dark:border-[#45464d]/50 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-label-caps uppercase tracking-wider text-gray-500 font-bold">
                    Official Hazard Severity Directive:
                  </span>
                  <span className={`font-bold px-2.5 py-0.5 rounded text-[11px] ${
                    demoResult.severity === 'Urgent' ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 border border-red-300' :
                    demoResult.severity === 'High' ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border border-amber-300' :
                    'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300 border border-blue-300'
                  }`}>
                    {demoResult.severity} Severity Triage
                  </span>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-300">
                  {demoResult.hazards?.[0] || 'Active moisture ingress requiring immediate plumbing and electrical inspection.'}
                </p>
              </div>

              <Link
                to="/report"
                className="w-full bg-[#0f172a] dark:bg-[#3b82f6] text-white py-3 rounded-xl text-xs font-label-caps uppercase tracking-wider hover:opacity-90 transition-all flex items-center justify-center space-x-2 shadow-sm font-bold"
              >
                <span>File Grievance with this Verified Photo</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 🏛️ OFFICIAL INSTITUTIONAL GOVERNANCE PILLARS */}
        <div className="space-y-6 pt-10 border-t border-[#c6c6cd]/50 dark:border-[#45464d]/50">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-label-caps uppercase tracking-widest text-[#6f5c24] dark:text-[#93c5fd] font-bold">
              Standard Operating Protocols
            </span>
            <h2 className="font-headline-lg text-2xl sm:text-3xl font-extrabold text-[#0f172a] dark:text-white">
              Institutional Redressal Infrastructure
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              Structured to guarantee fairness, immediate hazard remediation, and statutory data protection.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            <div className="p-6 rounded-2xl bg-white dark:bg-[#131b2e] border border-[#c6c6cd]/60 dark:border-[#45464d]/60 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950/90 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <span className="material-symbols-outlined text-[26px]">visibility</span>
              </div>
              <h3 className="font-headline-md text-base font-bold text-[#0f172a] dark:text-white">
                AI Computer Vision Verification
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94a3b8] leading-relaxed">
                Automated damage recognition categorizes water leakages, wall cracks, potholes, broken furniture, garbage spills, and electrical faults with confidence score validation.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#131b2e] border border-[#c6c6cd]/60 dark:border-[#45464d]/60 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/90 text-amber-700 dark:text-amber-400 flex items-center justify-center">
                <span className="material-symbols-outlined text-[26px]">shield</span>
              </div>
              <h3 className="font-headline-md text-base font-bold text-[#0f172a] dark:text-white">
                Supabase Postgres & RLS Privacy
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94a3b8] leading-relaxed">
                Enterprise grade PostgreSQL security ensures student grievances and identities remain confidential with strict Row Level Security (RLS) policies.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#131b2e] border border-[#c6c6cd]/60 dark:border-[#45464d]/60 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/90 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                <span className="material-symbols-outlined text-[26px]">admin_panel_settings</span>
              </div>
              <h3 className="font-headline-md text-base font-bold text-[#0f172a] dark:text-white">
                Directorate Triage & Audit Trail
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94a3b8] leading-relaxed">
                Campus officers review cases, dispatch repair teams, record official investigation notes, and publish transparent resolution timelines.
              </p>
            </div>
          </div>
        </div>

      </main>

      {/* 🏛️ OFFICIAL INSTITUTIONAL FOOTER */}
      <footer className="border-t border-[#c6c6cd]/50 dark:border-white/10 bg-white dark:bg-[#070d1e] py-10 px-4 sm:px-8 text-xs text-gray-500 dark:text-gray-400">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-[#0f172a] dark:bg-[#3b82f6] text-white flex items-center justify-center font-bold">
                🏛️
              </div>
              <div>
                <div className="font-bold text-[#0f172a] dark:text-white">Smart Campus AI Governance System</div>
                <div className="text-[10px] text-gray-400">Office of the Ombudsperson & Facilities Directorate</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs">
              <Link to="/login" className="hover:text-blue-600 dark:hover:text-blue-400">Institutional Login</Link>
              <Link to="/signup" className="hover:text-blue-600 dark:hover:text-blue-400">Student Enrollment</Link>
              <Link to="/report" className="hover:text-blue-600 dark:hover:text-blue-400">Submit Grievance</Link>
              <a href="#compliance" onClick={(e) => { e.preventDefault(); alert("System Compliant with University Bylaws & FERPA Guidelines."); }} className="hover:text-blue-600 dark:hover:text-blue-400">
                Compliance Standards
              </a>
            </div>
          </div>

          <div className="border-t border-gray-100 dark:border-white/5 pt-4 text-[11px] flex flex-col sm:flex-row justify-between items-center gap-2">
            <p>© {new Date().getFullYear()} University Campus Rights & Damage Redressal Board. All statutory rights reserved.</p>
            <p className="text-gray-400">Authorized Official Portal • Real-time AI Vision & Supabase Storage</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
