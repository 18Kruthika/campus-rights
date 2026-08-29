import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom';
import { StoreProvider, useCampusStore } from './services/store';
import { Layout } from './components/Layout';
import { Landing } from './pages/Landing';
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
 * - Redirects unauthenticated users to /login
 * - Enforces role-based access control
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
 * PublicOrRedirect Component:
 * If logged in, provides direct access to portal or landing
 */
const RootDispatcher = () => {
  const { isAuthenticated, user } = useCampusStore();
  if (isAuthenticated && user) {
    if (user.role === 'ADMIN') {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }
  return <Landing />;
};

function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Landing & Showcase */}
          <Route path="/" element={<RootDispatcher />} />
          <Route path="/landing" element={<Landing />} />

          {/* Authentication Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />

          {/* Protected Portal Shell */}
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            {/* Student-Exclusive Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/report" element={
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

            {/* Shared Authenticated Routes */}
            <Route path="/complaints" element={<History />} />
            <Route path="/complaints/:id" element={<ComplaintDetails />} />
            <Route path="/history" element={<History />} />
            <Route path="/ai-assistant" element={<AIAssistant />} />
            <Route path="/profile" element={<StudentProfile />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}

export default App;
