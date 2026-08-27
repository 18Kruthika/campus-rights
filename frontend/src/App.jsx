import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider } from './services/store';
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

function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />

          {/* Authenticated Portal Shell */}
          <Route element={<Layout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/complaints" element={<History />} />
            <Route path="/complaints/:id" element={<ComplaintDetails />} />
            <Route path="/report" element={<ReportIncident />} />
            <Route path="/ai-assistant" element={<AIAssistant />} />
            <Route path="/profile" element={<StudentProfile />} />
            <Route path="/history" element={<History />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}

export default App;
