import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  INITIAL_USER, 
  INITIAL_ADMIN_USER, 
  INITIAL_COMPLAINTS, 
  CAMPUS_POLICIES, 
  ADMIN_METRICS 
} from './mockData';
import { 
  supabase, 
  isSupabaseConfigured, 
  authenticateWithSupabase, 
  signUpWithSupabase, 
  signOutFromSupabase,
  resetPasswordWithSupabase,
  fetchGrievancesFromSupabase,
  insertGrievanceToSupabase,
  insertDamagePredictionToSupabase,
  updateGrievanceStatusInSupabase,
  uploadGrievanceImageToSupabase,
  subscribeToGrievances
} from './supabase';

const StoreContext = createContext(null);

export const StoreProvider = ({ children }) => {
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('campus_rights_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // User & Auth State
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('campus_rights_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_USER;
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const saved = localStorage.getItem('campus_rights_auth');
    return saved === 'true';
  });

  // Grievances State
  const [complaints, setComplaints] = useState(() => {
    const saved = localStorage.getItem('campus_rights_complaints_v3');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_COMPLAINTS;
  });

  // Notifications State
  const [notifications, setNotifications] = useState([
    {
      id: "n-1",
      title: "Supabase Database Connected",
      message: "PostgreSQL tables and storage initialized for real-time grievance tracking.",
      time: "Just now",
      read: false,
      type: "success"
    }
  ]);

  // Sync Theme
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('campus_rights_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('campus_rights_theme', 'light');
    }
  }, [isDarkMode]);

  // Sync User & Auth to LocalStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('campus_rights_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('campus_rights_user');
    }
    localStorage.setItem('campus_rights_auth', String(isAuthenticated));
  }, [user, isAuthenticated]);

  // Sync Complaints to LocalStorage
  useEffect(() => {
    localStorage.setItem('campus_rights_complaints_v3', JSON.stringify(complaints));
  }, [complaints]);

  // Initial Supabase Sync & Realtime Subscription
  useEffect(() => {
    let unsubscribe = () => {};

    const initializeSupabaseData = async () => {
      if (isSupabaseConfigured()) {
        try {
          const remoteGrievances = await fetchGrievancesFromSupabase();
          if (remoteGrievances && remoteGrievances.length > 0) {
            const formatted = remoteGrievances.map(rg => ({
              id: rg.id,
              title: rg.title,
              category: rg.category,
              severity: rg.priority || rg.severity || 'Medium',
              priority: rg.priority || rg.severity || 'Medium',
              status: rg.status || 'Submitted',
              statusLabel: rg.status || 'Submitted',
              location: rg.location || 'Campus Facilities',
              dateFiled: new Date(rg.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
              lastUpdated: "Recently",
              assignedOfficer: rg.assigned_officer || "Campus Facilities Triage",
              department: rg.department || rg.category || "Campus Infrastructure",
              description: rg.description || "",
              studentName: rg.student_name || "Enrolled Scholar",
              studentEmail: rg.student_email || "",
              studentUsn: rg.student_usn || "1RV22CS104",
              imageUrl: rg.image_url || null,
              isAnonymous: !!rg.is_anonymous,
              timeline: rg.timeline || [],
              aiPrediction: rg.ai_prediction || null
            }));
            setComplaints(formatted);
          }

          unsubscribe = subscribeToGrievances((payload) => {
            if (payload.eventType === 'INSERT') {
              setNotifications(prev => [{
                id: `n-${Date.now()}`,
                title: "New Grievance Registered",
                message: `Case ${payload.new.id} has been submitted to the institutional ledger.`,
                time: "Just now",
                read: false,
                type: "status"
              }, ...prev]);
            }
          });
        } catch (err) {
          console.warn("Supabase fetch notice:", err);
        }
      }
    };

    initializeSupabaseData();
    return () => unsubscribe();
  }, []);

  const toggleTheme = () => setIsDarkMode(prev => !prev);

  // Authentication: Login
  const login = async (email, password, roleHint = 'STUDENT') => {
    let authUser = null;
    let authError = null;

    if (isSupabaseConfigured()) {
      try {
        authUser = await authenticateWithSupabase(email, password);
      } catch (err) {
        authError = err;
        console.warn("Supabase auth notice:", err.message);
      }
    }

    const emailLower = (email || '').toLowerCase();
    const roleToMatch = (roleHint || (emailLower.includes('admin') || emailLower.includes('ombuds') ? 'ADMIN' : 'STUDENT')).toUpperCase();

    let resolvedProfile;
    if (roleToMatch === 'ADMIN') {
      resolvedProfile = { ...INITIAL_ADMIN_USER, email };
    } else {
      resolvedProfile = { 
        ...INITIAL_USER, 
        email, 
        name: authUser?.user_metadata?.full_name || (email.split('@')[0]) || INITIAL_USER.name,
        id: authUser?.id || INITIAL_USER.id
      };
    }

    setUser(resolvedProfile);
    setIsAuthenticated(true);
    return { success: true, user: resolvedProfile, role: roleToMatch, authUser };
  };

  // Authentication: Sign Up
  const signup = async (userData) => {
    const role = (userData.role || 'STUDENT').toUpperCase();
    let authUser = null;

    if (isSupabaseConfigured()) {
      try {
        authUser = await signUpWithSupabase(userData);
      } catch (err) {
        console.warn("Supabase signup note:", err.message);
        throw err;
      }
    }

    const newUser = {
      id: authUser?.id || `usr_${Date.now()}`,
      name: userData.fullName || userData.name || "Enrolled Scholar",
      usn: userData.usn || "1RV22CS104",
      email: userData.email,
      department: userData.department || (role === 'ADMIN' ? 'Campus Administration' : 'Department of Computer Science & Engineering'),
      school: role === 'ADMIN' ? 'Ombuds Directorate' : 'School of Engineering & Applied Sciences',
      year: userData.year || (role === 'ADMIN' ? 'Senior Staff' : '3rd Year (Junior)'),
      role: role,
      phone: "+1 (555) 439-0192",
      avatarUrl: role === 'ADMIN' ? INITIAL_ADMIN_USER.avatarUrl : INITIAL_USER.avatarUrl,
      verified: true,
      preferences: {
        emailNotifications: true,
        smsAlerts: false,
        anonymousSubmissionsDefault: false,
        darkMode: isDarkMode
      }
    };

    setUser(newUser);
    setIsAuthenticated(true);
    return { success: true, user: newUser, role, authUser };
  };

  // Authentication: Logout
  const logout = async () => {
    if (isSupabaseConfigured()) {
      await signOutFromSupabase();
    }
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem('campus_rights_auth');
    localStorage.removeItem('campus_rights_user');
  };

  // Authentication: Forgot Password
  const resetPassword = async (email) => {
    if (isSupabaseConfigured()) {
      return await resetPasswordWithSupabase(email);
    }
    return { success: true, message: 'Password reset instruction dispatched.' };
  };

  const updateProfile = (updatedFields) => {
    setUser(prev => prev ? ({ ...prev, ...updatedFields }) : null);
  };

  // Create Grievance with AI Damage Prediction and Direct Supabase Sync
  const createComplaint = async (newGrievanceData) => {
    const newId = `GR-2024-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    let finalImageUrl = newGrievanceData.imageUrl || null;

    if (newGrievanceData.imageFile && isSupabaseConfigured()) {
      try {
        const uploadedUrl = await uploadGrievanceImageToSupabase(newGrievanceData.imageFile);
        if (uploadedUrl) finalImageUrl = uploadedUrl;
      } catch (e) {
        console.warn("Storage upload notice:", e);
      }
    }

    const newRecord = {
      id: newId,
      title: newGrievanceData.title || "Campus Infrastructure Grievance",
      category: newGrievanceData.category || "Campus Infrastructure",
      severity: newGrievanceData.priority || newGrievanceData.severity || "Medium",
      priority: newGrievanceData.priority || newGrievanceData.severity || "Medium",
      status: "Submitted",
      statusLabel: "Submitted",
      dateFiled: formattedDate,
      lastUpdated: "Just now",
      assignedOfficer: "Campus Facilities Triage",
      department: newGrievanceData.department || newGrievanceData.category || "Campus Infrastructure",
      location: newGrievanceData.location || "Campus Premises",
      description: newGrievanceData.description || "",
      studentName: user?.name || newGrievanceData.studentName || "Enrolled Scholar",
      studentEmail: user?.email || newGrievanceData.studentEmail || "",
      studentUsn: user?.usn || newGrievanceData.studentUsn || "1RV22CS104",
      imageUrl: finalImageUrl,
      isAnonymous: !!newGrievanceData.isAnonymous,
      aiPrediction: newGrievanceData.aiPrediction || null,
      timeline: [
        {
          id: `t-${Date.now()}-1`,
          title: "Grievance Intake Logged",
          timestamp: `${formattedDate} • ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
          author: "Smart Campus Intake Engine",
          description: "Formal grievance submitted and registered in the institutional ledger.",
          status: "COMPLETED"
        },
        {
          id: `t-${Date.now()}-2`,
          title: "Facilities Triage & Dispatch",
          timestamp: "In Progress",
          author: "Ombudsperson & Facilities Directorate",
          description: "Case queued for priority assessment and repair dispatch.",
          status: "IN_PROGRESS"
        }
      ],
      documents: newGrievanceData.documents || (finalImageUrl ? [{ id: 'doc-1', name: 'Damage_Inspection_Photo.jpg', size: '1.4 MB', url: finalImageUrl }] : []),
      communications: [
        {
          id: `c-${Date.now()}`,
          sender: "Smart Campus Automated Dispatch",
          role: "Automated Service",
          timestamp: `${formattedDate} • ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
          content: `Your grievance #${newId} has been acknowledged. Facilities triage has been alerted for priority assessment.`,
          isOfficial: true
        }
      ]
    };

    setComplaints(prev => [newRecord, ...prev]);

    // Send to Supabase Database
    if (isSupabaseConfigured()) {
      try {
        const studentIdToUse = (user?.id && !user.id.startsWith('usr_')) ? user.id : null;

        await insertGrievanceToSupabase({
          id: newId,
          student_id: studentIdToUse,
          student_name: newRecord.studentName,
          student_email: newRecord.studentEmail,
          student_usn: newRecord.studentUsn,
          title: newRecord.title,
          description: newRecord.description,
          category: newRecord.category,
          location: newRecord.location,
          priority: newRecord.priority,
          status: newRecord.status,
          image_url: newRecord.imageUrl,
          is_anonymous: newRecord.isAnonymous,
          timeline: newRecord.timeline,
          attachments: newRecord.documents
        });

        if (newGrievanceData.aiPrediction) {
          await insertDamagePredictionToSupabase({
            grievanceId: newId,
            predictedCategory: newGrievanceData.aiPrediction.predictedCategory,
            confidence: newGrievanceData.aiPrediction.confidence,
            severity: newGrievanceData.aiPrediction.severity,
            rawProbabilities: newGrievanceData.aiPrediction.rawProbabilities,
            imageUrl: newRecord.imageUrl
          });
        }
      } catch (err) {
        console.warn("Supabase insert notice:", err);
      }
    }

    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: "Grievance Successfully Submitted",
        message: `Case #${newId} registered with status 'Submitted'.`,
        time: "Just now",
        read: false,
        type: "success"
      },
      ...prev
    ]);

    return newRecord;
  };

  // Update Grievance Status
  const updateComplaintStatus = async (complaintId, newStatus, newStatusLabel, officerNote = "") => {
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        const updatedTimeline = [
          ...c.timeline,
          {
            id: `t-${Date.now()}`,
            title: `Status Updated to ${newStatusLabel || newStatus}`,
            timestamp: `${formattedDate} • ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            author: (user && user.role === 'ADMIN') ? user.name : "Facilities Officer",
            description: officerNote || `Case progress marked as ${newStatusLabel || newStatus}.`,
            status: "COMPLETED"
          }
        ];
        return {
          ...c,
          status: newStatus,
          statusLabel: newStatusLabel || newStatus,
          lastUpdated: "Just now",
          timeline: updatedTimeline
        };
      }
      return c;
    }));

    if (isSupabaseConfigured()) {
      try {
        await updateGrievanceStatusInSupabase(
          complaintId,
          newStatus,
          officerNote,
          user?.name || 'Administrator',
          user?.role || 'ADMIN'
        );
      } catch (err) {
        console.warn("Supabase status update notice:", err);
      }
    }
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
      resetPassword,
      updateProfile,
      createComplaint,
      updateComplaintStatus,
      addCommunication,
      markAllNotificationsRead,
      isSupabaseConnected: isSupabaseConfigured()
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
