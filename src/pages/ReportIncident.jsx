import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCampusStore } from '../services/store';
import { analyzeCampusDamage, DAMAGE_CONFIGS } from '../services/aiDamageDetector';

export const ReportIncident = () => {
  const { createComplaint, user } = useCampusStore();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedCase, setSubmittedCase] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    studentName: user?.name || 'Enrolled Scholar',
    studentEmail: user?.email || 'scholar@university.edu',
    studentUsn: user?.usn || '1RV22CS104',
    category: 'Campus Infrastructure',
    title: '',
    description: '',
    location: '',
    dateOfIncident: new Date().toISOString().split('T')[0],
    priority: 'Medium',
    status: 'Submitted',
    isAnonymous: false,
    declaredTrue: false
  });

  // AI Damage Scanner State
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isAiScanning, setIsAiScanning] = useState(false);
  const [aiDetection, setAiDetection] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const CATEGORIES = [
    'Classroom',
    'Hostel / Student Housing',
    'Campus Infrastructure',
    'Electricity',
    'Water',
    'Cleanliness',
    'Parking',
    'Other'
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileProcess = async (file) => {
    if (!file) return;
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);

    // Trigger AI Damage Vision Detection
    setIsAiScanning(true);
    try {
      const result = await analyzeCampusDamage(file);
      setAiDetection(result);
    } catch (err) {
      console.error("AI scanning error:", err);
    } finally {
      setIsAiScanning(false);
    }
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileProcess(file);
  };

  const handleApplyAiSuggestions = () => {
    if (!aiDetection) return;
    setFormData(prev => ({
      ...prev,
      category: aiDetection.suggestedGrievanceCategory || prev.category,
      priority: aiDetection.suggestedPriority || prev.priority
    }));
  };

  const validateStep1 = () => {
    const errors = {};
    if (!formData.title.trim()) errors.title = 'Problem title is required';
    if (!formData.description.trim()) errors.description = 'Detailed description is required';
    if (!formData.location.trim()) errors.location = 'Campus location is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitGrievance = async (e) => {
    e.preventDefault();
    if (!formData.declaredTrue) {
      setFormErrors(prev => ({ ...prev, declaredTrue: 'Please acknowledge the accuracy of this report' }));
      return;
    }

    setIsSubmitting(true);
    try {
      const record = await createComplaint({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        location: formData.location,
        priority: formData.priority,
        status: 'Submitted',
        studentName: formData.studentName,
        studentEmail: formData.studentEmail,
        studentUsn: formData.studentUsn,
        isAnonymous: formData.isAnonymous,
        imageFile: selectedFile,
        imageUrl: imagePreview,
        aiPrediction: aiDetection
      });

      setSubmittedCase(record);
      setCurrentStep(3); // Show Success State
    } catch (err) {
      console.error("Error creating grievance:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-6 space-y-8 max-w-4xl mx-auto w-full min-w-0">
      {/* Header Banner */}
      <div className="border-b border-[#c6c6cd]/50 dark:border-[#45464d]/50 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label-caps text-xs uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
            Campus Rights & Infrastructure Redressal
          </span>
          <h1 className="font-headline-xl text-2xl sm:text-3xl font-bold text-[#0f172a] dark:text-[#dae2fd] mt-1">
            Submit Campus Grievance
          </h1>
        </div>

        {/* Multi-Step Indicators */}
        <div className="flex items-center space-x-2">
          <div className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-label-caps uppercase ${
            currentStep >= 1 ? 'bg-[#0f172a] text-white dark:bg-[#3b82f6]' : 'bg-[#f0edea] text-[#76777d]'
          }`}>
            <span>1. Details</span>
          </div>
          <span className="text-[#c6c6cd]">→</span>
          <div className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-label-caps uppercase ${
            currentStep >= 2 ? 'bg-[#0f172a] text-white dark:bg-[#3b82f6]' : 'bg-[#f0edea] text-[#76777d] dark:bg-[#1e293b]'
          }`}>
            <span>2. AI & Verify</span>
          </div>
        </div>
      </div>

      {/* STEP 1: Grievance Details Form */}
      {currentStep === 1 && (
        <form onSubmit={(e) => { e.preventDefault(); if (validateStep1()) setCurrentStep(2); }} className="space-y-6">
          <div className="bg-white dark:bg-[#131b2e] rounded-2xl border border-[#c6c6cd]/60 dark:border-[#45464d]/60 p-6 sm:p-8 space-y-6 shadow-sm">
            <h2 className="font-headline-md text-lg font-bold text-[#0f172a] dark:text-[#dae2fd]">
              Incident Information
            </h2>

            {/* Reporter Meta */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#f6f3f0] dark:bg-[#0f172a]/60 border border-[#c6c6cd]/30 dark:border-[#45464d]/30">
              <div>
                <label className="block text-xs font-label-caps uppercase text-[#76777d]">Student Name</label>
                <input
                  type="text"
                  name="studentName"
                  value={formData.studentName}
                  onChange={handleInputChange}
                  className="w-full bg-transparent border-0 border-b border-[#c6c6cd] dark:border-[#45464d] text-sm py-1 font-semibold text-[#0f172a] dark:text-[#dae2fd] focus:ring-0"
                />
              </div>
              <div>
                <label className="block text-xs font-label-caps uppercase text-[#76777d]">Student Email</label>
                <input
                  type="email"
                  name="studentEmail"
                  value={formData.studentEmail}
                  onChange={handleInputChange}
                  className="w-full bg-transparent border-0 border-b border-[#c6c6cd] dark:border-[#45464d] text-sm py-1 font-semibold text-[#0f172a] dark:text-[#dae2fd] focus:ring-0"
                />
              </div>
            </div>

            {/* Problem Title */}
            <div>
              <label className="block text-xs font-label-caps uppercase tracking-wider text-[#45464d] dark:text-[#bec6e0] mb-1">
                Problem Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., Deep Pothole on North Campus Road / Major Water Leakage in Block B Restroom"
                className={`w-full rounded-lg border ${
                  formErrors.title ? 'border-red-500' : 'border-[#c6c6cd] dark:border-[#45464d]'
                } bg-[#fcf9f6] dark:bg-[#1a233a] px-4 py-2.5 text-sm text-[#0f172a] dark:text-[#dae2fd] focus:ring-2 focus:ring-[#0f172a] dark:focus:ring-[#3b82f6]`}
              />
              {formErrors.title && <p className="text-xs text-red-500 mt-1">{formErrors.title}</p>}
            </div>

            {/* Category & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-label-caps uppercase tracking-wider text-[#45464d] dark:text-[#bec6e0] mb-1">
                  Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] px-4 py-2.5 text-sm text-[#0f172a] dark:text-[#dae2fd]"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase tracking-wider text-[#45464d] dark:text-[#bec6e0] mb-1">
                  Specific Location *
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="e.g. Block C - Room 304, Central Library 2nd Floor"
                  className={`w-full rounded-lg border ${
                    formErrors.location ? 'border-red-500' : 'border-[#c6c6cd] dark:border-[#45464d]'
                  } bg-[#fcf9f6] dark:bg-[#1a233a] px-4 py-2.5 text-sm text-[#0f172a] dark:text-[#dae2fd]`}
                />
                {formErrors.location && <p className="text-xs text-red-500 mt-1">{formErrors.location}</p>}
              </div>
            </div>

            {/* Priority & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-label-caps uppercase tracking-wider text-[#45464d] dark:text-[#bec6e0] mb-1">
                  Priority Level
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] px-4 py-2.5 text-sm text-[#0f172a] dark:text-[#dae2fd]"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent (Safety/Hazard)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase tracking-wider text-[#45464d] dark:text-[#bec6e0] mb-1">
                  Date of Incident
                </label>
                <input
                  type="date"
                  name="dateOfIncident"
                  value={formData.dateOfIncident}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#1a233a] px-4 py-2.5 text-sm text-[#0f172a] dark:text-[#dae2fd]"
                >
                </input>
              </div>
            </div>

            {/* Detailed Description */}
            <div>
              <label className="block text-xs font-label-caps uppercase tracking-wider text-[#45464d] dark:text-[#bec6e0] mb-1">
                Detailed Description *
              </label>
              <textarea
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Provide comprehensive details regarding the condition, hazard level, and exact surroundings..."
                className={`w-full rounded-lg border ${
                  formErrors.description ? 'border-red-500' : 'border-[#c6c6cd] dark:border-[#45464d]'
                } bg-[#fcf9f6] dark:bg-[#1a233a] px-4 py-2.5 text-sm text-[#0f172a] dark:text-[#dae2fd]`}
              />
              {formErrors.description && <p className="text-xs text-red-500 mt-1">{formErrors.description}</p>}
            </div>

            {/* Anonymous Toggle */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isAnonymous"
                name="isAnonymous"
                checked={formData.isAnonymous}
                onChange={handleInputChange}
                className="rounded border-[#c6c6cd] text-[#0f172a] focus:ring-[#0f172a]"
              />
              <label htmlFor="isAnonymous" className="text-xs text-[#45464d] dark:text-[#c6c6cd] cursor-pointer">
                Submit under confidential anonymous seal (Redacts personal identity from initial public notice)
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <Link
              to="/dashboard"
              className="px-6 py-3 border border-[#c6c6cd] dark:border-[#45464d] text-xs font-label-caps uppercase tracking-wider rounded-xl hover:bg-[#f0edea] dark:hover:bg-[#1e293b]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="bg-[#0f172a] dark:bg-[#3b82f6] text-white px-8 py-3 rounded-xl text-xs font-label-caps uppercase tracking-widest hover:opacity-90 flex items-center space-x-2 shadow-sm"
            >
              <span>Next: Upload Photo & AI Scan</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>
        </form>
      )}

      {/* STEP 2: Photo Upload & AI Damage Detection */}
      {currentStep === 2 && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#131b2e] rounded-2xl border border-[#c6c6cd]/60 dark:border-[#45464d]/60 p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-headline-md text-lg font-bold text-[#0f172a] dark:text-[#dae2fd]">
                  AI Damage Vision Inspection
                </h2>
                <p className="text-xs text-[#76777d]">
                  Upload an image of the campus damage for automated classification and confidence estimation.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="text-xs font-label-caps uppercase text-[#3b82f6] hover:underline"
              >
                ← Edit Details
              </button>
            </div>

            {/* Drag and Drop Zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleFileDrop}
              className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
                dragOver
                  ? 'border-[#3b82f6] bg-blue-50/50 dark:bg-blue-950/20'
                  : 'border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#162035]'
              }`}
            >
              <input
                type="file"
                id="damagePhoto"
                accept="image/*"
                onChange={(e) => handleFileProcess(e.target.files?.[0])}
                className="hidden"
              />

              {imagePreview ? (
                <div className="space-y-4">
                  <div className="relative max-w-md mx-auto rounded-xl overflow-hidden shadow-md border border-[#c6c6cd]/50">
                    <img src={imagePreview} alt="Damage Preview" className="w-full h-64 object-cover" />
                    {isAiScanning && (
                      <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex flex-col items-center justify-center space-y-2 text-white">
                        <div className="w-10 h-10 border-3 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-xs font-label-caps uppercase tracking-widest text-blue-300">
                          Neural Damage Classification in Progress...
                        </span>
                      </div>
                    )}
                  </div>
                  <label
                    htmlFor="damagePhoto"
                    className="inline-block cursor-pointer text-xs font-label-caps uppercase text-[#3b82f6] hover:underline"
                  >
                    Change / Re-upload Image
                  </label>
                </div>
              ) : (
                <label htmlFor="damagePhoto" className="cursor-pointer space-y-3 block">
                  <div className="w-14 h-14 mx-auto rounded-full bg-[#f0edea] dark:bg-[#1e293b] flex items-center justify-center text-[#76777d]">
                    <span className="material-symbols-outlined text-[32px]">add_a_photo</span>
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-[#0f172a] dark:text-[#dae2fd]">
                      Click to upload photo
                    </span>
                    <span className="text-xs text-[#76777d]"> or drag and drop here</span>
                  </div>
                  <p className="text-[11px] text-[#76777d]">Supports JPG, PNG, WEBP up to 10MB</p>
                </label>
              )}
            </div>

            {/* AI Results Box */}
            {aiDetection && !isAiScanning && (
              <div className="p-5 rounded-xl bg-gradient-to-tr from-[#f8fafc] to-[#f1f5f9] dark:from-[#0f172a] dark:to-[#1e293b] border border-blue-200 dark:border-blue-900/50 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#c6c6cd]/30 pb-3">
                  <div className="flex items-center space-x-3">
                    <span className="material-symbols-outlined text-[28px]" style={{ color: aiDetection.color }}>
                      {aiDetection.icon}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-[#0f172a] dark:text-white">
                        {aiDetection.categoryLabel}
                      </div>
                      <div className="text-[11px] text-[#64748b]">
                        Damage Model: {aiDetection.modelVersion}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
                      {aiDetection.confidencePercent} Confidence
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[#64748b] block">Suggested Grievance Category:</span>
                    <span className="font-semibold text-[#0f172a] dark:text-[#dae2fd]">
                      {aiDetection.suggestedGrievanceCategory}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748b] block">Suggested Priority:</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      {aiDetection.suggestedPriority}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleApplyAiSuggestions}
                  className="w-full bg-[#3b82f6] text-white py-2 px-4 rounded-lg text-xs font-label-caps uppercase tracking-wider hover:bg-blue-600 transition-colors flex items-center justify-center space-x-2"
                >
                  <span className="material-symbols-outlined text-[16px]">auto_fix_high</span>
                  <span>Auto-Apply AI Suggested Category & Priority</span>
                </button>
              </div>
            )}

            {/* Declaration & Submission */}
            <div className="pt-4 border-t border-[#c6c6cd]/40 dark:border-[#45464d]/40 space-y-3">
              <label className="flex items-start space-x-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  name="declaredTrue"
                  checked={formData.declaredTrue}
                  onChange={handleInputChange}
                  className="mt-0.5 rounded border-[#c6c6cd] text-[#0f172a] focus:ring-[#0f172a]"
                />
                <span className="text-xs text-[#45464d] dark:text-[#c6c6cd]">
                  I declare under the Academic Honor Code that the information and photo provided in this report are accurate and represent an authentic campus issue.
                </span>
              </label>
              {formErrors.declaredTrue && (
                <p className="text-xs text-red-500">{formErrors.declaredTrue}</p>
              )}
            </div>
          </div>

          {/* Submission Controls */}
          <div className="flex justify-between items-center">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="px-6 py-3 border border-[#c6c6cd] dark:border-[#45464d] text-xs font-label-caps uppercase tracking-wider rounded-xl hover:bg-[#f0edea] dark:hover:bg-[#1e293b]"
            >
              Back to Details
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmitGrievance}
              className="bg-[#0f172a] dark:bg-[#3b82f6] text-white px-8 py-3.5 rounded-xl text-xs font-label-caps uppercase tracking-widest hover:opacity-90 transition-all flex items-center space-x-2 shadow-md disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Syncing with Supabase...</span>
                </div>
              ) : (
                <>
                  <span>CONFIRM & SUBMIT GRIEVANCE</span>
                  <span className="material-symbols-outlined text-[18px]">send</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Success Confirmation State */}
      {currentStep === 3 && submittedCase && (
        <div className="bg-white dark:bg-[#131b2e] rounded-2xl border border-emerald-200 dark:border-emerald-900 p-8 text-center space-y-6 shadow-lg">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-300 mx-auto flex items-center justify-center">
            <span className="material-symbols-outlined text-[36px]">check_circle</span>
          </div>

          <div className="space-y-2">
            <h2 className="font-headline-lg text-2xl font-bold text-[#0f172a] dark:text-white">
              Grievance Registered Successfully
            </h2>
            <p className="text-xs text-[#76777d] max-w-md mx-auto">
              Your report has been entered into the Smart Campus institutional ledger with ID <strong className="text-[#0f172a] dark:text-white">{submittedCase.id}</strong>.
            </p>
          </div>

          <div className="max-w-md mx-auto bg-[#f6f3f0] dark:bg-[#0f172a]/60 rounded-xl p-4 text-left text-xs space-y-2 border border-[#c6c6cd]/40">
            <div className="flex justify-between">
              <span className="text-[#76777d]">Case Reference:</span>
              <span className="font-bold text-[#0f172a] dark:text-white">{submittedCase.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#76777d]">Assigned Category:</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400">{submittedCase.category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#76777d]">Initial Status:</span>
              <span className="font-semibold text-amber-600 dark:text-amber-400">Submitted (Under Triage)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#76777d]">Location:</span>
              <span className="text-[#0f172a] dark:text-white">{submittedCase.location}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Link
              to={`/complaints/${submittedCase.id}`}
              className="bg-[#0f172a] dark:bg-[#3b82f6] text-white px-6 py-3 rounded-xl text-xs font-label-caps uppercase tracking-wider hover:opacity-90"
            >
              Track Case Live
            </Link>
            <Link
              to="/dashboard"
              className="border border-[#c6c6cd] dark:border-[#45464d] px-6 py-3 rounded-xl text-xs font-label-caps uppercase tracking-wider hover:bg-[#f0edea] dark:hover:bg-[#1e293b]"
            >
              Return to Dashboard
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
