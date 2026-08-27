import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_USER, INITIAL_COMPLAINTS, CAMPUS_POLICIES, ADMIN_METRICS } from './mockData';

const StoreContext = createContext(null);

export const StoreProvider = ({ children }) => {
  // User State
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('campus_rights_user');
      return saved ? JSON.parse(saved) : INITIAL_USER;
    } catch {
      return INITIAL_USER;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem('campus_rights_auth') || true;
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

  // Persist User
  useEffect(() => {
    try {
      localStorage.setItem('campus_rights_user', JSON.stringify(user));
    } catch (e) {
      console.error(e);
    }
  }, [user]);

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

  const login = (credentials) => {
    // Check demo credentials or accept standard
    const updatedUser = {
      ...user,
      usn: credentials.usn || credentials.id || "1AH25AI022",
      email: credentials.email || (credentials.id && credentials.id.includes('@') ? credentials.id : "kruthika.s@campus.edu")
    };
    setUser(updatedUser);
    setIsAuthenticated(true);
    localStorage.setItem('campus_rights_auth', 'true');
    return true;
  };

  const signup = (userData) => {
    const newUser = {
      ...user,
      name: userData.fullName || userData.name,
      usn: userData.usn,
      email: userData.email,
      department: userData.department || user.department,
      year: userData.year || user.year
    };
    setUser(newUser);
    setIsAuthenticated(true);
    localStorage.setItem('campus_rights_auth', 'true');
    return true;
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('campus_rights_auth');
  };

  const switchRole = (role) => {
    setUser(prev => ({ ...prev, role }));
  };

  const updateProfile = (updatedFields) => {
    setUser(prev => ({ ...prev, ...updatedFields }));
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
            author: user.role === 'ADMIN' ? user.name : "Ombudsperson Office",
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
      sender: user.name,
      role: user.role === 'ADMIN' ? 'Investigating Officer' : 'Complainant',
      timestamp: `${formattedDate} • ${formattedTime}`,
      content: messageContent,
      isOfficial: user.role === 'ADMIN'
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
      switchRole,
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
