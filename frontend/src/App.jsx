import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom';
import { StoreProvider, useCampusStore } from './services/store';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { SignUp } from './pages/SignUp';
import { Dashboard } from './pages/Dashboard';
import { ReportIncident } from './pages/ReportIncident';
import { ComplaintDetails } from './pages/ComplaintDetails';
import { AIAssistant } from './pages/AIAssistant';
import { StudentProfile } from './pages/StudentProfile';
import { History } from './pages/History';
import { AdminDashboard } from './pages/AdminDashboard';

/**
 * ProtectedRoute Component:
 * - Directs unauthenticated users to /login
 * - Enforces role-based access control (Student vs Admin)
 * - Redirects mismatched role attempts back to appropriate dashboard
 */
export const ProtectedRoute = ({ allowedRoles, children }) => {
  const { isAuthenticated, user } = useCampusStore();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'ADMIN') {
      return <Navigate to="/admin" replace />;
    } else {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children ? children : <Outlet />;
};

/**
 * RootRedirect Component:
 * Dynamically routes to /admin for Admins and /dashboard for Students, or /login if unauthenticated.
 */
const RootRedirect = () => {
  const { isAuthenticated, user } = useCampusStore();
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role === 'ADMIN') {
    return <Navigate to="/admin" replace />;
  }
  return <Navigate to="/dashboard" replace />;
};

function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />

          {/* Authenticated Portal Shell (Protected) */}
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            {/* Root Dispatcher */}
            <Route path="/" element={<RootRedirect />} />

            {/* Student-Exclusive Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/student" element={<Navigate to="/dashboard" replace />} />
            <Route path="/student/dashboard" element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/report" element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <ReportIncident />
              </ProtectedRoute>
            } />
            <Route path="/student/report" element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <ReportIncident />
              </ProtectedRoute>
            } />

            {/* Admin-Exclusive Routes */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/dashboard" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />

            {/* Shared Authenticated Routes (Accessible to both Student and Admin) */}
            <Route path="/complaints" element={<History />} />
            <Route path="/student/complaints" element={<History />} />
            <Route path="/complaints/:id" element={<ComplaintDetails />} />
            <Route path="/ai-assistant" element={<AIAssistant />} />
            <Route path="/student/ai-assistant" element={<AIAssistant />} />
            <Route path="/profile" element={<StudentProfile />} />
            <Route path="/student/profile" element={<StudentProfile />} />
            <Route path="/history" element={<History />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}

export default App;
