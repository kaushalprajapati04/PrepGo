import React from 'react';
import Loader from './components/common/Loader';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import Home from './pages/public/Home';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import ForgotPassword from './pages/public/ForgotPassword';

// Authenticated Dashboard Pages
import Dashboard from './pages/dashboard/Dashboard';
import CodingPractice from './pages/dashboard/CodingPractice';
import SQLPractice from './pages/dashboard/SQLPractice';
import Aptitude from './pages/dashboard/Aptitude';
import InterviewPrep from './pages/dashboard/InterviewPrep';
import MockInterview from './pages/dashboard/MockInterview';
import CompanyPrep from './pages/dashboard/CompanyPrep';
import ResumeBuilder from './pages/dashboard/ResumeBuilder';
import ATSChecker from './pages/dashboard/ATSChecker';
import ApplicationTracker from './pages/dashboard/ApplicationTracker';
import NotesDocuments from './pages/dashboard/NotesDocuments';
import Progress from './pages/dashboard/Progress';
import Profile from './pages/dashboard/Profile';
import Settings from './pages/dashboard/Settings';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Loader fullPage text="Loading PrepGo…" />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const App = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
      </Route>

      {/* Auth Pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Authenticated Dashboard Routes */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/coding" element={<CodingPractice />} />
        <Route path="/coding/:id" element={<CodingPractice />} />
        <Route path="/sql" element={<SQLPractice />} />
        <Route path="/sql/:id" element={<SQLPractice />} />
        <Route path="/aptitude" element={<Aptitude />} />
        <Route path="/interview" element={<InterviewPrep />} />
        <Route path="/interview/:id" element={<InterviewPrep />} />
        <Route path="/mock" element={<MockInterview />} />
        <Route path="/mock/:id" element={<MockInterview />} />
        <Route path="/company" element={<CompanyPrep />} />
        <Route path="/company/:id" element={<CompanyPrep />} />
        <Route path="/resume" element={<ResumeBuilder />} />
        <Route path="/ats" element={<ATSChecker />} />
        <Route path="/tracker" element={<ApplicationTracker />} />
        <Route path="/notes" element={<NotesDocuments />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/help" element={<Settings />} />
      </Route>

      {/* Catch-all Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
