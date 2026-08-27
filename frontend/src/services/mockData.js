export const INITIAL_USER = {
  id: "usr_98821034",
  name: "Kruthika Saravanan",
  usn: "1AH25AI022",
  email: "kruthika.s@campus.edu",
  department: "Department of Artificial Intelligence & Data Science",
  school: "School of Engineering & Applied Sciences",
  year: "3rd Year (Junior)",
  advisor: "Dr. Alistair Vance, Dean of Academic Affairs",
  phone: "+1 (555) 439-0192",
  role: "STUDENT", // 'STUDENT' or 'ADMIN'
  avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  verified: true,
  enrollmentDate: "August 2023",
  gpa: "3.88 / 4.00",
  address: "Room 412, Henderson Residential College, University Campus",
  emergencyContact: {
    name: "Dr. R. Saravanan",
    relationship: "Guardian / Parent",
    phone: "+1 (555) 231-8840"
  },
  preferences: {
    emailNotifications: true,
    smsAlerts: false,
    anonymousSubmissionsDefault: false,
    darkMode: false,
    twoFactorAuth: true,
    ferpaDirectoryMasking: true,
    auditTrailLogging: true,
    redactSensitiveLedgerItems: false,
    retentionPeriod: "1_YEAR"
  }
};

export const INITIAL_ADMIN_USER = {
  id: "usr_admin_001",
  name: "Eleanor Vance",
  usn: "ADMIN-OMBUDS-01",
  email: "ombuds.officer@campus.edu",
  department: "Office of Academic Integrity & Institutional Ombudsperson",
  school: "University Ombuds Directorate",
  year: "Senior Officer",
  advisor: "University Board of Regents",
  phone: "+1 (555) 901-4412",
  role: "ADMIN",
  avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
  verified: true,
  enrollmentDate: "January 2019",
  gpa: "N/A",
  address: "Administration Building, Suite 300, Campus Center",
  emergencyContact: {
    name: "Campus Security Dispatch",
    relationship: "Institutional Liaison",
    phone: "+1 (555) 911-0000"
  },
  preferences: {
    emailNotifications: true,
    smsAlerts: true,
    anonymousSubmissionsDefault: false,
    darkMode: false,
    twoFactorAuth: true,
    ferpaDirectoryMasking: true,
    auditTrailLogging: true,
    redactSensitiveLedgerItems: false,
    retentionPeriod: "PERMANENT"
  }
};

export const REGISTERED_ACCOUNTS = [
  {
    identifiers: ["1AH25AI022", "kruthika.s@campus.edu", "student"],
    password: "password123",
    role: "STUDENT",
    profile: INITIAL_USER
  },
  {
    identifiers: ["1AH25AI099", "student@campus.edu"],
    password: "password123",
    role: "STUDENT",
    profile: {
      ...INITIAL_USER,
      id: "usr_student_099",
      name: "Marcus Aurelius Chen",
      usn: "1AH25AI099",
      email: "student@campus.edu",
      department: "Department of Computer Science & Engineering"
    }
  },
  {
    identifiers: ["ADMIN-OMBUDS-01", "ombuds.officer@campus.edu", "admin@campus.edu", "admin"],
    password: "adminpass",
    role: "ADMIN",
    profile: INITIAL_ADMIN_USER
  },
  {
    identifiers: ["ADMIN-DEAN-02", "dean.academic@campus.edu"],
    password: "adminpass",
    role: "ADMIN",
    profile: {
      ...INITIAL_ADMIN_USER,
      id: "usr_admin_002",
      name: "Dr. Alistair Vance",
      usn: "ADMIN-DEAN-02",
      email: "dean.academic@campus.edu",
      department: "Office of the Dean of Academic Affairs"
    }
  }
];

export const INITIAL_COMPLAINTS = [
  {
    id: "CR-2024-8921",
    title: "Unauthorized Deductions in Fall Tuition Statement",
    category: "Financial / Billing Grievance",
    severity: "High",
    status: "UNDER_REVIEW", // 'UNDER_REVIEW', 'ACTION_REQUIRED', 'RESOLVED', 'COMMITTEE_REVIEW', 'INTAKE_REVIEW'
    statusLabel: "Under Review",
    dateFiled: "Oct 24, 2024",
    lastUpdated: "2 hours ago",
    assignedOfficer: "Eleanor Vance, Institutional Ombudsperson",
    department: "Student Financial Services & Registrar",
    policyCode: "Policy 14-B (Fee Transparency & Advance Notification)",
    description: "Submitted a formal grievance regarding unexplained auxiliary facility and laboratory surcharge fees ($480.00) added to the Fall 2024 tuition billing statement without the mandatory 30-day prior notification stipulated under University Financial Code § 14-B.",
    impactStatement: "Impedes course registration hold clearance and impacts scheduled scholarship disbursement.",
    isConfidential: true,
    isAnonymous: false,
    involvedParties: [
      { name: "Bursar's Office Billing Desk", role: "Respondent Department" },
      { name: "Prof. H. Sterling", role: "Department Chair (Witness)" }
    ],
    timeline: [
      {
        id: "t1",
        title: "Grievance Intake Recorded",
        timestamp: "Oct 24, 2024 • 09:30 AM",
        author: "System Intake Dispatch",
        description: "Initial formal report submitted with supporting PDF statements.",
        status: "COMPLETED"
      },
      {
        id: "t2",
        title: "Investigating Officer Assigned",
        timestamp: "Oct 25, 2024 • 11:15 AM",
        author: "Ombudsperson Office",
        description: "Case assigned to Eleanor Vance for document verification and audit.",
        status: "COMPLETED"
      },
      {
        id: "t3",
        title: "Bursar Department Request Dispatched",
        timestamp: "Oct 26, 2024 • 02:40 PM",
        author: "Eleanor Vance",
        description: "Formal inquiry sent to Financial Services seeking line-item ledger reconciliation.",
        status: "IN_PROGRESS"
      },
      {
        id: "t4",
        title: "Committee Hearing & Fee Adjustment",
        timestamp: "Estimated: Nov 02, 2024",
        author: "Academic Grievance Board",
        description: "Formal review of ledger discrepancy and provisional hold waiver.",
        status: "PENDING"
      }
    ],
    documents: [
      {
        id: "doc-1",
        name: "Tuition_Statement_Fall2024_Itemized.pdf",
        size: "1.4 MB",
        uploadedAt: "Oct 24, 2024",
        type: "application/pdf"
      },
      {
        id: "doc-2",
        name: "Registrar_Confirmation_Email_Dispute.pdf",
        size: "340 KB",
        uploadedAt: "Oct 24, 2024",
        type: "application/pdf"
      }
    ],
    communications: [
      {
        id: "c1",
        sender: "Eleanor Vance (Ombudsperson)",
        role: "Investigating Officer",
        timestamp: "Oct 25, 2024 • 03:20 PM",
        content: "Thank you for providing the itemized billing excerpt. We have flagged the $480.00 laboratory fee line item and requested an expedited review from the Bursar.",
        isOfficial: true
      },
      {
        id: "c2",
        sender: "Kruthika Saravanan",
        role: "Complainant",
        timestamp: "Oct 25, 2024 • 04:05 PM",
        content: "Thank you Officer Vance. Please note that the course registration window closes on Nov 05, so removing the provisional hold is critical.",
        isOfficial: false
      }
    ]
  },
  {
    id: "CR-2023-4412",
    title: "Grade Dispute: Advanced Algorithms Final Exam Evaluation",
    category: "Academic Evaluation & Grading",
    severity: "Medium",
    status: "RESOLVED",
    statusLabel: "Resolved",
    dateFiled: "Nov 12, 2023",
    lastUpdated: "Dec 04, 2023",
    assignedOfficer: "Dean Marcus Thorne",
    department: "Computer Science Faculty Board",
    policyCode: "Policy 08-C (Objective Grading Rubric Adherence)",
    description: "Appealed deduction of 18 points on Question 4 regarding computational complexity proof, where the published solution key omitted valid topological sorting alternatives.",
    impactStatement: "Affected cumulative letter grade calculation.",
    isConfidential: false,
    isAnonymous: false,
    involvedParties: [
      { name: "Prof. Kenneth Wright", role: "Course Instructor" }
    ],
    timeline: [
      {
        id: "t1",
        title: "Grade Appeal Submitted",
        timestamp: "Nov 12, 2023",
        author: "Student Portal",
        description: "Submitted exam rubric comparison and cited published textbook proof.",
        status: "COMPLETED"
      },
      {
        id: "t2",
        title: "Faculty Board Re-Evaluation",
        timestamp: "Nov 28, 2023",
        author: "Dean Marcus Thorne",
        description: "Departmental curriculum committee confirmed alternative proof validity.",
        status: "COMPLETED"
      },
      {
        id: "t3",
        title: "Grade Adjustment Approved",
        timestamp: "Dec 04, 2023",
        author: "Registrar Office",
        description: "Transcript updated to 'A' grade with formal letter of resolution issued.",
        status: "COMPLETED"
      }
    ],
    documents: [
      {
        id: "doc-3",
        name: "Final_Exam_Submission_Scan.pdf",
        size: "2.8 MB",
        uploadedAt: "Nov 12, 2023",
        type: "application/pdf"
      }
    ],
    communications: []
  },
  {
    id: "CR-2023-5098",
    title: "Facility Accessibility Non-Compliance (Hall B Auditorium)",
    category: "Accessibility & Disability Accommodation",
    severity: "Urgent",
    status: "ACTION_REQUIRED",
    statusLabel: "Action Required",
    dateFiled: "Jan 18, 2024",
    lastUpdated: "Yesterday",
    assignedOfficer: "Sarah Jenkins, Campus ADA Coordinator",
    department: "Facilities & Campus Infrastructure",
    policyCode: "Policy 03-A (Equal Access & Universal Design)",
    description: "Automated door opener and elevator access in Hall B Lecture Auditorium have been out of service for over 14 consecutive days during core seminar lectures.",
    impactStatement: "Denies equitable physical access to mobility-impaired scholars.",
    isConfidential: false,
    isAnonymous: false,
    involvedParties: [
      { name: "Campus Facilities Maintenance Team", role: "Service Vendor" }
    ],
    timeline: [
      {
        id: "t1",
        title: "Report Filed",
        timestamp: "Jan 18, 2024",
        author: "Student Portal",
        description: "Report filed with photo verification of malfunctioning door sensor.",
        status: "COMPLETED"
      },
      {
        id: "t2",
        title: "Action Notice Issued",
        timestamp: "Jan 20, 2024",
        author: "Sarah Jenkins",
        description: "Urgent remediation directive served to Facilities Directorate.",
        status: "COMPLETED"
      }
    ],
    documents: [
      {
        id: "doc-4",
        name: "Door_Malfunction_Photo_Evidence.jpg",
        size: "820 KB",
        uploadedAt: "Jan 18, 2024",
        type: "image/jpeg"
      }
    ],
    communications: []
  },
  {
    id: "CR-2023-6124",
    title: "Retaliatory Evaluation Allegation in Lab Project Assessment",
    category: "Faculty Conduct & Ethics",
    severity: "High",
    status: "UNDER_REVIEW",
    statusLabel: "Under Review",
    dateFiled: "Feb 02, 2024",
    lastUpdated: "3 days ago",
    assignedOfficer: "Ombudsperson Office",
    department: "School of Engineering Ethics Council",
    policyCode: "Policy 01-E (Whistleblower Protection & Anti-Retaliation)",
    description: "Subjected to punitive project score reductions following good-faith submission of an equipment maintenance safety notice.",
    impactStatement: "Academic credit progression and research assistantship eligibility.",
    isConfidential: true,
    isAnonymous: false,
    involvedParties: [
      { name: "Engineering Lab Supervisor", role: "Respondent" }
    ],
    timeline: [
      {
        id: "t1",
        title: "Confidential Grievance Logged",
        timestamp: "Feb 02, 2024",
        author: "Ombuds Intake",
        description: "Confidential review initiated under Whistleblower Code 01-E.",
        status: "COMPLETED"
      }
    ],
    documents: [],
    communications: []
  },
  {
    id: "CR-2024-1049",
    title: "Hostel Curfew & Disciplinary Notice Appeal",
    category: "Student Housing & Residential Life",
    severity: "Medium",
    status: "COMMITTEE_REVIEW",
    statusLabel: "Committee Review",
    dateFiled: "Feb 14, 2024",
    lastUpdated: "5 days ago",
    assignedOfficer: "Warden Committee Chair",
    department: "Residential Life Board",
    policyCode: "Policy 07-D (Hostel Regulations & Late Entry Protocol)",
    description: "Appeal against an administrative late-entry penalty incurred while returning from an officially sanctioned inter-collegiate hackathon competition.",
    impactStatement: "Residential sanction point removal.",
    isConfidential: false,
    isAnonymous: false,
    involvedParties: [
      { name: "Henderson Hostel Warden Office", role: "Issuing Authority" }
    ],
    timeline: [
      {
        id: "t1",
        title: "Notice Appeal Filed",
        timestamp: "Feb 14, 2024",
        author: "Student Portal",
        description: "Attached university travel sanction letter and competition verification.",
        status: "COMPLETED"
      }
    ],
    documents: [],
    communications: []
  }
];

export const CAMPUS_POLICIES = [
  {
    code: "POL-01-E",
    title: "Whistleblower Protection & Non-Retaliation",
    category: "Ethics & Compliance",
    summary: "Guarantees full immunity from academic, administrative, or disciplinary retaliation for scholars reporting safety, regulatory, or policy infractions in good faith.",
    citation: "Student Code of Conduct § 1.5 (Revised 2023)"
  },
  {
    code: "POL-08-C",
    title: "Fair Academic Evaluation & Grade Dispute Rights",
    category: "Academic Affairs",
    summary: "Outlines procedural rights to review examination rubrics, request independent faculty double-blind grading, and appeal arbitrary evaluation metrics within 30 days.",
    citation: "Academic Charter Art. 8, Cl. 3"
  },
  {
    code: "POL-14-B",
    title: "Institutional Fee Transparency & Billing Notice",
    category: "Financial Services",
    summary: "Prohibits retroactive or unannounced auxiliary assessments. Mandates a 30-calendar-day public notice period prior to applying facility, tech, or activity levies.",
    citation: "Bursar Governance Standard § 14-B"
  },
  {
    code: "POL-03-A",
    title: "Equal Access, Universal Design & Accessibility Compliance",
    category: "Disability & Inclusion",
    summary: "Mandates rapid 48-hour remediation for physical, digital, or classroom access barriers violating the Universal Education Accessibility Standard.",
    citation: "Equal Opportunities Directive 2022"
  },
  {
    code: "POL-07-D",
    title: "Residential Life Regulations & Sanction Review",
    category: "Housing",
    summary: "Standardizes disciplinary hearings for housing code infractions, permitting academic advisor representation and immediate waiver for verified campus-approved events.",
    citation: "Residential Handbook § 7.4"
  }
];

export const ADMIN_METRICS = {
  totalOpenCases: 142,
  committeePending: 18,
  avgResolutionDays: 4.2,
  appealsFiled: 3,
  resolvedThisMonth: 38,
  complianceScore: "98.4%",
  breakdownByCategory: [
    { name: "Financial & Billing", count: 48, percentage: 34 },
    { name: "Academic Evaluation", count: 42, percentage: 30 },
    { name: "Facilities & Access", count: 28, percentage: 20 },
    { name: "Housing & Conduct", count: 24, percentage: 16 }
  ]
};

export const AI_SUGGESTED_PROMPTS = [
  "What are my rights during a formal academic integrity hearing?",
  "How do I challenge an unexplained auxiliary fee on my tuition statement?",
  "Can an instructor alter syllabus grading weights after the semester starts?",
  "What evidence is required to file a confidential retaliation complaint?",
  "Draft a formal request to waive a provisional registration hold"
];
