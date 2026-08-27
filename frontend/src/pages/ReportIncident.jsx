import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCampusStore } from '../services/store';

export const ReportIncident = () => {
  const { createComplaint, user, policies } = useCampusStore();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedCase, setSubmittedCase] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    category: 'Financial / Billing Grievance',
    title: '',
    dateOfIncident: new Date().toISOString().split('T')[0],
    department: 'Student Financial Services & Registrar',
    severity: 'Medium',
    description: '',
    impactStatement: '',
    respondentName: '',
    respondentRole: 'Department Body / Administrative Office',
    witnesses: '',
    isConfidential: true,
    isAnonymous: !!user?.preferences?.anonymousSubmissionsDefault,
    policyCode: 'POL-14-B (Institutional Fee Transparency & Billing Notice)',
    desiredResolution: '',
    declaredTrue: false,
    digitalSignature: user.name
  });

  const [uploadedFiles, setUploadedFiles] = useState([
    { id: 'f1', name: 'Itemized_Billing_Notice_Statement.pdf', size: '1.2 MB' }
  ]);
  const [dragOver, setDragOver] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear field error
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      const newDocs = files.map(f => ({
        id: `file-${Date.now()}-${Math.random()}`,
        name: f.name,
        size: `${(f.size / (1024 * 1024)).toFixed(2)} MB`
      }));
      setUploadedFiles(prev => [...prev, ...newDocs]);
    }
  };

  const removeFile = (id) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  const validateStep = (step) => {
    const errors = {};
    if (step === 1) {
      if (!formData.title.trim()) errors.title = "Incident title is required.";
      if (!formData.description.trim() || formData.description.length < 20) {
        errors.description = "Please provide a detailed narrative (minimum 20 characters).";
      }
    } else if (step === 2) {
      if (!formData.respondentName.trim()) {
        errors.respondentName = "Respondent name or department is required.";
      }
    } else if (step === 3) {
      if (!formData.desiredResolution.trim()) {
        errors.desiredResolution = "Please specify the desired institutional resolution.";
      }
      if (!formData.declaredTrue) {
        errors.declaredTrue = "You must attest to the factual accuracy of this report.";
      }
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => prev - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateStep(3)) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const newRecord = createComplaint({
        title: formData.title,
        category: formData.category,
        severity: formData.severity,
        department: formData.department,
        policyCode: formData.policyCode,
        description: formData.description,
        impactStatement: formData.impactStatement || formData.desiredResolution,
        isConfidential: formData.isConfidential,
        isAnonymous: formData.isAnonymous,
        involvedParties: [
          { name: formData.respondentName, role: formData.respondentRole },
          ...(formData.witnesses ? [{ name: formData.witnesses, role: 'Witness / Supporting Scholar' }] : [])
        ],
        documents: uploadedFiles.map(f => ({
          id: f.id,
          name: f.name,
          size: f.size,
          uploadedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          type: 'application/pdf'
        }))
      });

      setIsSubmitting(false);
      setSubmittedCase(newRecord);
    }, 800);
  };

  return (
    <div className="py-6 space-y-8 w-full min-w-0 animate-in fade-in duration-300">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs font-metadata text-[#45464d] dark:text-[#c6c6cd]">
        <Link to="/dashboard" className="hover:text-[#0f172a] dark:hover:text-[#dae2fd] transition-colors">
          Dashboard
        </Link>
        <span className="material-symbols-outlined text-[14px]">chevron_right</span>
        <Link to="/complaints" className="hover:text-[#0f172a] dark:hover:text-[#dae2fd] transition-colors">
          Complaints Registry
        </Link>
        <span className="material-symbols-outlined text-[14px]">chevron_right</span>
        <span className="text-[#0f172a] dark:text-[#dae2fd] font-bold">New Grievance Report</span>
      </nav>

      {/* Main Form Canvas Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full min-w-0">
        {/* Left Margin: Step Indicator (4 cols) */}
        <aside className="lg:col-span-4 min-w-0">
          <div className="sticky top-24 bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md p-6 shadow-xs">
            <h2 className="font-label-caps text-xs uppercase tracking-widest text-[#45464d] dark:text-[#7c839b] mb-6 pb-2 border-b border-[#c6c6cd]/50 dark:border-[#45464d]/50">
              Submission Progress
            </h2>

            <ul className="space-y-8 relative before:absolute before:inset-y-0 before:left-[15px] before:w-[1.5px] before:bg-[#c6c6cd]/60 dark:before:bg-[#45464d]/60">
              {/* Step 1 */}
              <li
                onClick={() => currentStep > 1 && setCurrentStep(1)}
                className={`relative pl-10 cursor-pointer group ${currentStep === 1 ? 'font-bold' : ''}`}
              >
                <span
                  className={`absolute left-0 top-0.5 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    currentStep === 1
                      ? 'bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e]'
                      : currentStep > 1
                      ? 'bg-[#6f5c24] dark:bg-[#fbe09b] text-[#ffffff] dark:text-[#241a00]'
                      : 'bg-[#f0edea] dark:bg-[#292a2e] text-[#76777d] border border-[#c6c6cd]'
                  }`}
                >
                  {currentStep > 1 ? (
                    <span className="material-symbols-outlined text-[16px]">check</span>
                  ) : (
                    '1'
                  )}
                </span>
                <span className="block font-label-caps text-xs uppercase text-[#6f5c24] dark:text-[#fbe09b]">
                  Phase 1
                </span>
                <span className="block font-headline-lg text-base text-[#0f172a] dark:text-[#dae2fd]">
                  Incident Details
                </span>
                <span className="block font-metadata text-xs text-[#76777d]">
                  Narrative, date & evidence files
                </span>
              </li>

              {/* Step 2 */}
              <li
                onClick={() => currentStep > 2 && setCurrentStep(2)}
                className={`relative pl-10 cursor-pointer group ${currentStep === 2 ? 'font-bold' : ''}`}
              >
                <span
                  className={`absolute left-0 top-0.5 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    currentStep === 2
                      ? 'bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e]'
                      : currentStep > 2
                      ? 'bg-[#6f5c24] dark:bg-[#fbe09b] text-[#ffffff] dark:text-[#241a00]'
                      : 'bg-[#f0edea] dark:bg-[#292a2e] text-[#76777d] border border-[#c6c6cd]'
                  }`}
                >
                  {currentStep > 2 ? (
                    <span className="material-symbols-outlined text-[16px]">check</span>
                  ) : (
                    '2'
                  )}
                </span>
                <span className="block font-label-caps text-xs uppercase text-[#6f5c24] dark:text-[#fbe09b]">
                  Phase 2
                </span>
                <span className="block font-headline-lg text-base text-[#0f172a] dark:text-[#dae2fd]">
                  Involved Parties
                </span>
                <span className="block font-metadata text-xs text-[#76777d]">
                  Respondents & confidentiality
                </span>
              </li>

              {/* Step 3 */}
              <li className={`relative pl-10 ${currentStep === 3 ? 'font-bold' : ''}`}>
                <span
                  className={`absolute left-0 top-0.5 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    currentStep === 3
                      ? 'bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e]'
                      : 'bg-[#f0edea] dark:bg-[#292a2e] text-[#76777d] border border-[#c6c6cd]'
                  }`}
                >
                  3
                </span>
                <span className="block font-label-caps text-xs uppercase text-[#6f5c24] dark:text-[#fbe09b]">
                  Phase 3
                </span>
                <span className="block font-headline-lg text-base text-[#0f172a] dark:text-[#dae2fd]">
                  Policy & Declaration
                </span>
                <span className="block font-metadata text-xs text-[#76777d]">
                  Code mapping & signature
                </span>
              </li>
            </ul>

            <div className="mt-8 pt-4 border-t border-[#c6c6cd]/50 dark:border-[#45464d]/50">
              <div className="flex items-center space-x-2 text-[#6f5c24] dark:text-[#fbe09b] text-xs font-metadata">
                <span className="material-symbols-outlined text-[18px]">lock</span>
                <span>Protected by FERPA Academic Privacy</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Area: Form Wizard (8 cols) */}
        <section className="lg:col-span-8 min-w-0 bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md p-6 sm:p-8 md:p-10 shadow-xs">
          {/* STEP 1: Incident Details */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-[#c6c6cd]/50 dark:border-[#45464d]/50 pb-4">
                <span className="font-label-caps text-xs uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
                  Step 1 of 3
                </span>
                <h1 className="font-headline-xl text-2xl sm:text-3xl font-bold text-[#0f172a] dark:text-[#dae2fd] mt-1">
                  Incident Information & Statement
                </h1>
                <p className="font-body-md text-xs sm:text-sm text-[#45464d] dark:text-[#c6c6cd] mt-1">
                  Detail the nature of the violation, procedural irregularity, or unfair assessment.
                </p>
              </div>

              {/* Category & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                    Grievance Classification
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2.5 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                  >
                    <option>Financial / Billing Grievance</option>
                    <option>Academic Evaluation & Grading</option>
                    <option>Faculty Conduct & Ethics</option>
                    <option>Accessibility & Accommodation</option>
                    <option>Student Housing & Residential</option>
                    <option>Discrimination & Equal Access</option>
                  </select>
                </div>

                <div>
                  <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                    Date of Incident
                  </label>
                  <input
                    type="date"
                    name="dateOfIncident"
                    value={formData.dateOfIncident}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2.5 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                  />
                </div>
              </div>

              {/* Title Input */}
              <div>
                <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  Incident Title / Headline *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g., Unauthorized Laboratory Surcharge on Fall Tuition Ledger"
                  className={`w-full px-3 py-2.5 bg-[#f0edea] dark:bg-[#131b2e] border rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5] ${
                    formErrors.title ? 'border-[#ba1a1a]' : 'border-[#c6c6cd] dark:border-[#45464d]'
                  }`}
                />
                {formErrors.title && (
                  <p className="text-xs text-[#ba1a1a] mt-1">{formErrors.title}</p>
                )}
              </div>

              {/* Narrative Statement */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd]">
                    Factual Narrative & Sequence of Events *
                  </label>
                  <span className="font-metadata text-[11px] text-[#76777d]">
                    {formData.description.length} characters
                  </span>
                </div>
                <textarea
                  rows="6"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Clearly describe what occurred, dates, interactions with university personnel, and how policy requirements were violated..."
                  className={`w-full px-3 py-2.5 bg-[#f0edea] dark:bg-[#131b2e] border rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5] ${
                    formErrors.description ? 'border-[#ba1a1a]' : 'border-[#c6c6cd] dark:border-[#45464d]'
                  }`}
                ></textarea>
                {formErrors.description && (
                  <p className="text-xs text-[#ba1a1a] mt-1">{formErrors.description}</p>
                )}
              </div>

              {/* Evidence Drag and Drop */}
              <div>
                <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  Evidence & Supporting Documentation (PDF, Images, Emails)
                </label>
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    handleFileUpload({ target: { files: e.dataTransfer.files } });
                  }}
                  className={`border-2 border-dashed rounded-md p-6 text-center transition-colors ${
                    dragOver
                      ? 'border-[#0f172a] bg-[#f0edea] dark:bg-[#292a2e]'
                      : 'border-[#c6c6cd] dark:border-[#45464d] bg-[#fcf9f6] dark:bg-[#131b2e]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[36px] text-[#76777d] mb-2">
                    cloud_upload
                  </span>
                  <p className="font-body-md text-sm text-[#0f172a] dark:text-[#dae2fd] font-semibold">
                    Drag and drop evidence files here, or browse
                  </p>
                  <p className="font-metadata text-xs text-[#76777d] mt-1">
                    Supports PDF, PNG, JPEG, DOCX up to 25MB per file
                  </p>
                  <label className="inline-block mt-3 px-4 py-1.5 bg-[#f0edea] dark:bg-[#292a2e] text-xs font-label-caps uppercase tracking-wider rounded border border-[#c6c6cd] cursor-pointer hover:bg-[#eae8e5]">
                    Browse Device Files
                    <input
                      type="file"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Uploaded Files List */}
                {uploadedFiles.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {uploadedFiles.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between p-2.5 bg-[#f6f3f0] dark:bg-[#292a2e] border border-[#c6c6cd]/50 rounded text-xs"
                      >
                        <div className="flex items-center space-x-2 truncate">
                          <span className="material-symbols-outlined text-[18px] text-[#6f5c24]">
                            description
                          </span>
                          <span className="font-body-md font-medium text-[#0f172a] dark:text-[#dae2fd] truncate">
                            {file.name}
                          </span>
                          <span className="text-[#76777d] font-metadata shrink-0">({file.size})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(file.id)}
                          className="text-[#ba1a1a] hover:opacity-80 p-1 shrink-0"
                        >
                          <span className="material-symbols-outlined text-[16px]">close</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={nextStep}
                  className="px-6 py-2.5 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] font-label-caps text-xs uppercase tracking-wider rounded hover:opacity-90 flex items-center gap-2"
                >
                  <span>Proceed to Involved Parties</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Involved Parties & Confidentiality */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-[#c6c6cd]/50 dark:border-[#45464d]/50 pb-4">
                <span className="font-label-caps text-xs uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
                  Step 2 of 3
                </span>
                <h1 className="font-headline-xl text-2xl sm:text-3xl font-bold text-[#0f172a] dark:text-[#dae2fd] mt-1">
                  Involved Parties & Privacy Level
                </h1>
                <p className="font-body-md text-xs sm:text-sm text-[#45464d] dark:text-[#c6c6cd] mt-1">
                  Specify the responding entities and set your confidentiality protections.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                    Primary Respondent / Unit *
                  </label>
                  <input
                    type="text"
                    name="respondentName"
                    value={formData.respondentName}
                    onChange={handleInputChange}
                    placeholder="e.g. Bursar's Office Billing Desk or Prof. Name"
                    className={`w-full px-3 py-2.5 bg-[#f0edea] dark:bg-[#131b2e] border rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5] ${
                      formErrors.respondentName ? 'border-[#ba1a1a]' : 'border-[#c6c6cd] dark:border-[#45464d]'
                    }`}
                  />
                  {formErrors.respondentName && (
                    <p className="text-xs text-[#ba1a1a] mt-1">{formErrors.respondentName}</p>
                  )}
                </div>

                <div>
                  <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                    Respondent Entity Role
                  </label>
                  <select
                    name="respondentRole"
                    value={formData.respondentRole}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2.5 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                  >
                    <option>Department Body / Administrative Office</option>
                    <option>Course Instructor / Faculty Member</option>
                    <option>Hostel Warden / Residential Staff</option>
                    <option>Teaching Assistant / Lab Evaluator</option>
                    <option>Student Organization / Peer Body</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  Witnesses / Supporting Persons (Optional)
                </label>
                <input
                  type="text"
                  name="witnesses"
                  value={formData.witnesses}
                  onChange={handleInputChange}
                  placeholder="Names of peer scholars, faculty advisors, or staff who witnessed the occurrence..."
                  className="w-full px-3 py-2.5 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                />
              </div>

              {/* Confidentiality Toggle Box */}
              <div className="p-5 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded-md space-y-4">
                <h3 className="font-headline-lg text-base font-bold text-[#0f172a] dark:text-[#dae2fd]">
                  Confidentiality Protections
                </h3>

                <label className="flex items-start space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isConfidential"
                    checked={formData.isConfidential}
                    onChange={handleInputChange}
                    className="mt-0.5 rounded border-[#c6c6cd] text-[#0f172a] focus:ring-[#0f172a]"
                  />
                  <div>
                    <span className="font-body-md text-xs font-semibold text-[#0f172a] dark:text-[#dae2fd] block">
                      Restricted Ombudsperson Confidentiality (Recommended)
                    </span>
                    <span className="font-metadata text-xs text-[#45464d] dark:text-[#c6c6cd]">
                      Your identity is only revealed to the investigating officer and hearing tribunal chair.
                    </span>
                  </div>
                </label>

                <label className="flex items-start space-x-3 cursor-pointer pt-2 border-t border-[#c6c6cd]/40">
                  <input
                    type="checkbox"
                    name="isAnonymous"
                    checked={formData.isAnonymous}
                    onChange={handleInputChange}
                    className="mt-0.5 rounded border-[#c6c6cd] text-[#0f172a] focus:ring-[#0f172a]"
                  />
                  <div>
                    <span className="font-body-md text-xs font-semibold text-[#0f172a] dark:text-[#dae2fd] block">
                      Complete Anonymous Whistleblower Filing
                    </span>
                    <span className="font-metadata text-xs text-[#45464d] dark:text-[#c6c6cd]">
                      Name redacted from all reports. Note that certain personal grade corrections may require partial identity verification.
                    </span>
                  </div>
                </label>
              </div>

              {/* Navigation Buttons */}
              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={prevStep}
                  className="px-5 py-2.5 text-xs font-label-caps uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] hover:underline flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={nextStep}
                  className="px-6 py-2.5 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] font-label-caps text-xs uppercase tracking-wider rounded hover:opacity-90 flex items-center gap-2"
                >
                  <span>Proceed to Policy & Signature</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Policy Selection & Digital Signature */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-[#c6c6cd]/50 dark:border-[#45464d]/50 pb-4">
                <span className="font-label-caps text-xs uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
                  Step 3 of 3
                </span>
                <h1 className="font-headline-xl text-2xl sm:text-3xl font-bold text-[#0f172a] dark:text-[#dae2fd] mt-1">
                  Policy Code & Formal Attestation
                </h1>
                <p className="font-body-md text-xs sm:text-sm text-[#45464d] dark:text-[#c6c6cd] mt-1">
                  Select the applicable institutional policy clause and digitally sign your filing.
                </p>
              </div>

              {/* Policy Code Select */}
              <div>
                <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  Applicable Campus Policy / Code Clause
                </label>
                <select
                  name="policyCode"
                  value={formData.policyCode}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2.5 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5]"
                >
                  {policies.map(p => (
                    <option key={p.code} value={`${p.code} (${p.title})`}>
                      {p.code} — {p.title}
                    </option>
                  ))}
                  <option>Other / General Institutional Standard of Fair Treatment</option>
                </select>
              </div>

              {/* Desired Resolution Input */}
              <div>
                <label className="block font-label-caps text-xs uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] mb-1">
                  Requested Remedy / Desired Resolution *
                </label>
                <textarea
                  rows="3"
                  name="desiredResolution"
                  value={formData.desiredResolution}
                  onChange={handleInputChange}
                  placeholder="e.g. Complete waiver and reversal of the $480 fee, alongside lifting of the registration hold..."
                  className={`w-full px-3 py-2.5 bg-[#f0edea] dark:bg-[#131b2e] border rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5] ${
                    formErrors.desiredResolution ? 'border-[#ba1a1a]' : 'border-[#c6c6cd] dark:border-[#45464d]'
                  }`}
                ></textarea>
                {formErrors.desiredResolution && (
                  <p className="text-xs text-[#ba1a1a] mt-1">{formErrors.desiredResolution}</p>
                )}
              </div>

              {/* Digital Attestation */}
              <div className="p-5 bg-[#f6f3f0] dark:bg-[#1a233a] border border-[#c6c6cd] dark:border-[#45464d] rounded-md space-y-3">
                <h4 className="font-label-caps text-xs uppercase tracking-wider text-[#0f172a] dark:text-[#dae2fd]">
                  Formal Scholar Declaration
                </h4>
                <p className="font-body-md text-xs text-[#45464d] dark:text-[#c6c6cd] leading-relaxed">
                  I hereby declare under the University Academic Honor Code that the information supplied in this grievance is accurate to the best of my knowledge. I understand that submitting knowingly false statements is subject to student disciplinary review.
                </p>

                <label className="flex items-start space-x-2.5 pt-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="declaredTrue"
                    checked={formData.declaredTrue}
                    onChange={handleInputChange}
                    className="mt-0.5 rounded border-[#c6c6cd] text-[#0f172a] focus:ring-[#0f172a]"
                  />
                  <span className="font-metadata text-xs text-[#0f172a] dark:text-[#dae2fd] font-semibold">
                    I solemnly attest to the truthfulness of this submission.
                  </span>
                </label>
                {formErrors.declaredTrue && (
                  <p className="text-xs text-[#ba1a1a]">{formErrors.declaredTrue}</p>
                )}

                <div className="pt-2">
                  <label className="block font-label-caps text-[10px] uppercase text-[#76777d] mb-1">
                    Digital Signature
                  </label>
                  <input
                    type="text"
                    disabled
                    value={formData.isAnonymous ? "ANONYMOUS SCHOLAR (VERIFIED TOKEN)" : formData.digitalSignature}
                    className="w-full px-3 py-1.5 bg-[#eae8e5] dark:bg-[#131b2e] border border-[#c6c6cd] rounded text-xs font-serif text-[#0f172a] dark:text-[#dae2fd]"
                  />
                </div>
              </div>

              {/* Navigation & Submit Buttons */}
              <div className="pt-4 flex justify-between items-center">
                <button
                  type="button"
                  onClick={prevStep}
                  className="px-5 py-2.5 text-xs font-label-caps uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] hover:underline flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="px-8 py-3 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] font-label-caps text-xs uppercase tracking-widest rounded hover:opacity-90 flex items-center gap-2 shadow-sm disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                  ) : (
                    <>
                      <span>SUBMIT FORMAL GRIEVANCE</span>
                      <span className="material-symbols-outlined text-[16px]">gavel</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Submission Success Modal */}
      {submittedCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in zoom-in-95 duration-200">
          <div className="w-full max-w-lg bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md shadow-2xl p-8 text-center space-y-5">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#f8dd98] text-[#746128] flex items-center justify-center">
              <span className="material-symbols-outlined text-[36px]">verified</span>
            </div>

            <div>
              <span className="font-label-caps text-xs uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
                Filing Logged in Academic Ledger
              </span>
              <h3 className="font-headline-lg text-2xl font-bold text-[#0f172a] dark:text-[#dae2fd] mt-1">
                Grievance #{submittedCase.id} Created
              </h3>
              <p className="font-body-md text-xs sm:text-sm text-[#45464d] dark:text-[#c6c6cd] mt-2 leading-relaxed">
                Your report <strong>"{submittedCase.title}"</strong> has been formally registered with the Ombudsperson Office under {submittedCase.policyCode}.
              </p>
            </div>

            <div className="p-4 bg-[#f0edea] dark:bg-[#131b2e] border border-[#c6c6cd] dark:border-[#45464d] rounded text-left text-xs font-metadata space-y-1">
              <p><strong>Tracking Ref:</strong> #{submittedCase.id}</p>
              <p><strong>Assigned To:</strong> {submittedCase.assignedOfficer}</p>
              <p><strong>Status:</strong> Under Preliminary Review</p>
            </div>

            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={() => navigate(`/complaints/${submittedCase.id}`)}
                className="px-6 py-2.5 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] font-label-caps text-xs uppercase tracking-wider rounded hover:opacity-90"
              >
                View Case Progress
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2.5 border border-[#c6c6cd] text-xs font-label-caps uppercase tracking-wider text-[#45464d] dark:text-[#c6c6cd] rounded hover:bg-[#f0edea]"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
