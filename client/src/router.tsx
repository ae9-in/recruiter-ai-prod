import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import AppShell from './components/layout/AppShell';

import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// Recruiter Pages
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import CandidatesPage from './pages/recruiter/CandidatesPage';
import CandidateProfilePage from './pages/recruiter/CandidateProfilePage';
import InterviewsPage from './pages/recruiter/InterviewsPage';
import InterviewDetailPage from './pages/recruiter/InterviewDetailPage';
import CompareView from './pages/recruiter/CompareView';
import ReportsPage from './pages/recruiter/ReportsPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UsersPage from './pages/admin/UsersPage';
import JobsPage from './pages/admin/JobsPage';
import QuestionBankPage from './pages/admin/QuestionBankPage';
import TemplatesPage from './pages/admin/TemplatesPage';
import DepartmentsPage from './pages/admin/DepartmentsPage';
import AIConfigPage from './pages/admin/AIConfigPage';
import AuditLogsPage from './pages/admin/AuditLogsPage';

// Candidate Pages
import CandidatePortal from './pages/candidate/CandidatePortal';
import ProfileSetupPage from './pages/candidate/ProfileSetupPage';
import InterviewRoomPage from './pages/candidate/InterviewRoomPage';

// Route Guard for authenticated Recruiter/Admin roles
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({
  children,
  allowedRoles,
}) => {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="w-screen h-screen bg-void flex items-center justify-center text-slate-500 font-bold uppercase tracking-widest dot-grid">
        Verifying security clearance...
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/recruiter'} replace />;
  }

  return <AppShell>{children}</AppShell>;
};

export const AppRouter: React.FC = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      {/* Public Landing Page */}
      <Route path="/" element={<HomePage />} />

      {/* Public Auth routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Candidate Portal paths */}
      <Route path="/interview/join/:token" element={<CandidatePortal />} />
      <Route path="/interview/setup/:token" element={<ProfileSetupPage />} />
      <Route path="/interview/room/:token" element={<InterviewRoomPage />} />

      {/* Recruiter Workspace paths */}
      <Route
        path="/recruiter"
        element={
          <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
            <RecruiterDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/candidates"
        element={
          <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
            <CandidatesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/candidates/:id"
        element={
          <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
            <CandidateProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/interviews"
        element={
          <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
            <InterviewsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/interviews/:id"
        element={
          <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
            <InterviewDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/compare"
        element={
          <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
            <CompareView />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/reports"
        element={
          <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
            <ReportsPage />
          </ProtectedRoute>
        }
      />

      {/* Admin Command Center paths */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <UsersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/jobs"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <JobsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/questions"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <QuestionBankPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/templates"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <TemplatesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/departments"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DepartmentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/ai-config"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AIConfigPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/audit-logs"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AuditLogsPage />
          </ProtectedRoute>
        }
      />

      {/* 404 Fallback redirection */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRouter;
