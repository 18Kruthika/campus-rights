import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_USER, INITIAL_ADMIN_USER, REGISTERED_ACCOUNTS, INITIAL_COMPLAINTS, CAMPUS_POLICIES, ADMIN_METRICS } from './mockData';
import { authenticateWithSupabase } from './supabase';

const StoreContext = createContext(null);

export const StoreProvider = ({ children }) => {
  // Authentication State (strictly checked against stored session)
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const isAuth = localStorage.getItem('campus_rights_auth') === 'true';
    const savedUser = localStorage.getItem('campus_rights_user');
    return isAuth && !!savedUser;
  });

  // User State
  const [user, setUser] = useState(() => {
    try {
      const isAuth = localStorage.getItem('campus_rights_auth') === 'true';
      const saved = localStorage.getItem('campus_rights_user');
      if (isAuth && saved) {
        return JSON.parse(saved);
      }
      return null;
    } catch {
      return null;
    }
  });

  // Complaints State
  const [complaints, setComplaints] = useState(() => {
    try {
      const saved = localStorage.getItem('campus_rights_complaints');
      return saved ? JSON.parse(saved) : INITIAL_COMPLAINTS;
    } catch {
      return INITIAL_COMPLAINTS;
    }
  });

  // Notifications State
  const [notifications, setNotifications] = useState([
    {
      id: "n1",
      title: "Hearing Date Confirmed",
      message: "The Academic Grievance Board has set a review date for Case #CR-2024-8921 on Nov 02.",
      time: "15m ago",
      read: false,
      type: "hearing"
    },
    {
      id: "n2",
      title: "Investigator Message",
      message: "Officer Eleanor Vance left a note on your itemized billing statement inquiry.",
      time: "2h ago",
      read: false,
      type: "message"
    },
    {
      id: "n3",
      title: "Policy Update Notification",
      message: "Student Handbook section 4.2 has updated procedural timelines for Fall 2024.",
      time: "1d ago",
      read: true,
      type: "policy"
    }
  ]);

  // Dark Mode State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('campus_rights_theme') === 'dark';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('campus_rights_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('campus_rights_theme', 'light');
    }
  }, [isDarkMode]);

  // Persist User when authenticated
  useEffect(() => {
    try {
      if (isAuthenticated && user) {
        localStorage.setItem('campus_rights_user', JSON.stringify(user));
        localStorage.setItem('campus_rights_auth', 'true');
      } else {
        localStorage.removeItem('campus_rights_user');
        localStorage.removeItem('campus_rights_auth');
      }
    } catch (e) {
      console.error(e);
    }
  }, [user, isAuthenticated]);

  // Persist Complaints
  useEffect(() => {
    try {
      localStorage.setItem('campus_rights_complaints', JSON.stringify(complaints));
    } catch (e) {
      console.error(e);
    }
  }, [complaints]);

  // Actions
  const toggleTheme = () => setIsDarkMode(prev => !prev);

  /**
   * Explicit Role-based Login:
   * Validates credentials, checks the user's authentic role, and ensures role matches selectedRole.
   */
  const login = async (credentials) => {
    const { usn, email, id, password, selectedRole } = credentials;
    const identifier = (usn || email || id || '').trim();
    const pwd = (password || '').trim();
    const roleToMatch = (selectedRole || 'STUDENT').toUpperCase();

    if (!identifier) {
      throw new Error("University Seat Number (USN) or Institutional ID is required.");
    }
    if (!pwd) {
      throw new Error("Password is required.");
    }

    // Attempt optional Supabase login if configured
    if (identifier.includes('@')) {
      const supabaseUser = await authenticateWithSupabase(identifier, pwd);
      if (supabaseUser) {
        const userRole = (supabaseUser.user_metadata?.role || supabaseUser.role || 'STUDENT').toUpperCase();
        if (userRole !== roleToMatch) {
          throw new Error("The selected role does not match this account.");
        }
        const profile = {
          id: supabaseUser.id,
          name: supabaseUser.user_metadata?.full_name || (roleToMatch === 'ADMIN' ? 'Officer ' + identifier : 'Scholar ' + identifier),
          usn: supabaseUser.user_metadata?.usn || identifier,
          email: supabaseUser.email || identifier,
          role: roleToMatch,
          department: supabaseUser.user_metadata?.department || (roleToMatch === 'ADMIN' ? 'Ombuds Directorate' : 'Academic Affairs'),
          avatarUrl: roleToMatch === 'ADMIN' ? INITIAL_ADMIN_USER.avatarUrl : INITIAL_USER.avatarUrl,
          verified: true
        };
        setUser(profile);
        setIsAuthenticated(true);
        return { success: true, user: profile, role: roleToMatch };
      }
    }

    // Match against REGISTERED_ACCOUNTS directory
    const foundAcc = REGISTERED_ACCOUNTS.find(acc =>
      acc.identifiers.some(item => item.toLowerCase() === identifier.toLowerCase())
    );

    if (foundAcc) {
      if (foundAcc.password && foundAcc.password !== pwd) {
        throw new Error("Invalid password. Please check your credentials.");
      }
      if (foundAcc.role !== roleToMatch) {
        throw new Error("The selected role does not match this account.");
      }

      const activeProfile = {
        ...foundAcc.profile,
        role: foundAcc.role
      };
      setUser(activeProfile);
      setIsAuthenticated(true);
      return { success: true, user: activeProfile, role: activeProfile.role };
    }

    // Check custom registered users from localStorage (created via signup)
    try {
      const registered = JSON.parse(localStorage.getItem('campus_rights_registered_users') || '[]');
      const match = registered.find(u =>
        (u.usn && u.usn.toLowerCase() === identifier.toLowerCase()) ||
        (u.email && u.email.toLowerCase() === identifier.toLowerCase())
      );
      if (match) {
        if (match.password && match.password !== pwd) {
          throw new Error("Invalid password. Please check your credentials.");
        }
        if (match.role !== roleToMatch) {
          throw new Error("The selected role does not match this account.");
        }
        setUser(match);
        setIsAuthenticated(true);
        return { success: true, user: match, role: match.role };
      }
    } catch (e) {
      if (e.message && e.message.includes("The selected role")) throw e;
    }

    // Default institutional identifier heuristics:
    // If identifier starts with "admin" or "ombuds" -> role is ADMIN.
    // Otherwise -> role is STUDENT.
    const inferredRole = (identifier.toLowerCase().startsWith('admin') || identifier.toLowerCase().startsWith('ombuds')) ? 'ADMIN' : 'STUDENT';
    
    if (inferredRole !== roleToMatch) {
      throw new Error("The selected role does not match this account.");
    }

    const fallbackProfile = roleToMatch === 'ADMIN' ? {
      ...INITIAL_ADMIN_USER,
      id: `usr_${Date.now()}`,
      usn: identifier,
      email: identifier.includes('@') ? identifier : `${identifier.toLowerCase()}@campus.edu`,
      role: 'ADMIN'
    } : {
      ...INITIAL_USER,
      id: `usr_${Date.now()}`,
      usn: identifier,
      email: identifier.includes('@') ? identifier : `${identifier.toLowerCase()}@campus.edu`,
      role: 'STUDENT'
    };

    setUser(fallbackProfile);
    setIsAuthenticated(true);
    return { success: true, user: fallbackProfile, role: roleToMatch };
  };

  const signup = (userData) => {
    const role = (userData.role || 'STUDENT').toUpperCase();
    const newUser = {
      id: `usr_${Date.now()}`,
      name: userData.fullName || userData.name || "Enrolled Scholar",
      usn: userData.usn,
      email: userData.email,
      department: userData.department || (role === 'ADMIN' ? 'Office of Academic Integrity' : 'Department of Computer Science & Engineering'),
      school: role === 'ADMIN' ? 'Ombuds Directorate' : 'School of Engineering & Applied Sciences',
      year: userData.year || (role === 'ADMIN' ? 'Senior Staff' : '3rd Year (Junior)'),
      role: role,
      advisor: "Dr. Alistair Vance, Dean of Academic Affairs",
      phone: "+1 (555) 439-0192",
      avatarUrl: role === 'ADMIN' ? INITIAL_ADMIN_USER.avatarUrl : INITIAL_USER.avatarUrl,
      verified: true,
      enrollmentDate: "Fall 2024",
      gpa: role === 'ADMIN' ? 'N/A' : '3.85 / 4.00',
      address: "Henderson Residential College, University Campus",
      emergencyContact: {
        name: "Campus Liaison",
        relationship: "Guardian / Department",
        phone: "+1 (555) 231-8840"
      },
      preferences: {
        emailNotifications: true,
        smsAlerts: false,
        anonymousSubmissionsDefault: false,
        darkMode: isDarkMode,
        twoFactorAuth: true,
        ferpaDirectoryMasking: true,
        auditTrailLogging: true,
        redactSensitiveLedgerItems: false,
        retentionPeriod: "1_YEAR"
      }
    };

    // Save to registered list
    try {
      const existing = JSON.parse(localStorage.getItem('campus_rights_registered_users') || '[]');
      localStorage.setItem('campus_rights_registered_users', JSON.stringify([...existing, { ...newUser, password: userData.password }]));
    } catch (e) {
      console.error(e);
    }

    setUser(newUser);
    setIsAuthenticated(true);
    return { success: true, user: newUser, role };
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem('campus_rights_auth');
    localStorage.removeItem('campus_rights_user');
  };

  const updateProfile = (updatedFields) => {
    setUser(prev => prev ? ({ ...prev, ...updatedFields }) : null);
  };

  const createComplaint = (newComplaintData) => {
    const newId = `CR-2024-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const newRecord = {
      id: newId,
      title: newComplaintData.title || "Academic Policy Inquiry",
      category: newComplaintData.category || "General Grievance",
      severity: newComplaintData.severity || "Medium",
      status: "UNDER_REVIEW",
      statusLabel: "Under Review",
      dateFiled: formattedDate,
      lastUpdated: "Just now",
      assignedOfficer: "Ombudsperson Intake Triage",
      department: newComplaintData.department || "Academic Affairs",
      policyCode: newComplaintData.policyCode || "Policy Standard (General)",
      description: newComplaintData.description || "",
      impactStatement: newComplaintData.impactStatement || "Requires institutional review.",
      isConfidential: !!newComplaintData.isConfidential,
      isAnonymous: !!newComplaintData.isAnonymous,
      involvedParties: newComplaintData.involvedParties || [{ name: "Designated Campus Body", role: "Respondent" }],
      timeline: [
        {
          id: `t-${Date.now()}-1`,
          title: "Grievance Intake Recorded",
          timestamp: `${formattedDate} • ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
          author: "System Intake Dispatch",
          description: "Formal report successfully submitted and logged in the institutional ledger.",
          status: "COMPLETED"
        },
        {
          id: `t-${Date.now()}-2`,
          title: "Preliminary Officer Assignment",
          timestamp: "Pending Review",
          author: "Ombudsperson Office",
          description: "Case is queued for initial merit assessment.",
          status: "IN_PROGRESS"
        }
      ],
      documents: newComplaintData.documents || [],
      communications: [
        {
          id: `c-${Date.now()}`,
          sender: "Campus Rights Intake System",
          role: "Automated Dispatch",
          timestamp: `${formattedDate} • ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
          content: `Your report #${newId} has been registered under institutional protocol. An investigating officer will be assigned within 2 business days.`,
          isOfficial: true
        }
      ]
    };

    setComplaints(prev => [newRecord, ...prev]);

    // Add notification
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: "Report Successfully Submitted",
        message: `Case #${newId} has been created and queued for ombudsperson review.`,
        time: "Just now",
        read: false,
        type: "success"
      },
      ...prev
    ]);

    return newRecord;
  };

  const updateComplaintStatus = (complaintId, newStatus, newStatusLabel, officerNote = "") => {
    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        const now = new Date();
        const formattedDate = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        const updatedTimeline = [
          ...c.timeline,
          {
            id: `t-${Date.now()}`,
            title: `Status Updated to ${newStatusLabel}`,
            timestamp: `${formattedDate} • ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            author: (user && user.role === 'ADMIN') ? user.name : "Ombudsperson Office",
            description: officerNote || `Case progress marked as ${newStatusLabel}.`,
            status: "COMPLETED"
          }
        ];
        return {
          ...c,
          status: newStatus,
          statusLabel: newStatusLabel,
          lastUpdated: "Just now",
          timeline: updatedTimeline
        };
      }
      return c;
    }));
  };

  const addCommunication = (complaintId, messageContent) => {
    if (!messageContent || !messageContent.trim()) return;
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const formattedTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newMsg = {
      id: `comm-${Date.now()}`,
      sender: user ? user.name : "User",
      role: (user && user.role === 'ADMIN') ? 'Investigating Officer' : 'Complainant',
      timestamp: `${formattedDate} • ${formattedTime}`,
      content: messageContent,
      isOfficial: user && user.role === 'ADMIN'
    };

    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        return {
          ...c,
          communications: [...(c.communications || []), newMsg],
          lastUpdated: "Just now"
        };
      }
      return c;
    }));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <StoreContext.Provider value={{
      user,
      isAuthenticated,
      complaints,
      policies: CAMPUS_POLICIES,
      adminMetrics: ADMIN_METRICS,
      notifications,
      isDarkMode,
      toggleTheme,
      login,
      signup,
      logout,
      updateProfile,
      createComplaint,
      updateComplaintStatus,
      addCommunication,
      markAllNotificationsRead
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useCampusStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useCampusStore must be used within a StoreProvider");
  }
  return context;
};
