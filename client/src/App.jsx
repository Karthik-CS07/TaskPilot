import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import GuestRoute from './components/common/GuestRoute';
import NotificationToast from './components/common/NotificationToast';
import ProtectedRoute from './components/common/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import DashboardLayout from './layouts/DashboardLayout';
import PublicLayout from './layouts/PublicLayout';
import AIAssistantPage from './pages/AIAssistantPage';
import AnalyticsPage from './pages/AnalyticsPage';
import DashboardPage from './pages/DashboardPage';
import KanbanPage from './pages/KanbanPage';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ProjectDetailsPage from './pages/ProjectDetailsPage';
import ProjectsPage from './pages/ProjectsPage';
import RegisterPage from './pages/RegisterPage';
import SettingsPage from './pages/SettingsPage';
import TasksPage from './pages/TasksPage';
import TeamWorkspacePage from './pages/TeamWorkspacePage';

const withDashboardLayout = (element) => (
  <ProtectedRoute>
    <DashboardLayout>{element}</DashboardLayout>
  </ProtectedRoute>
);

/**
 * Root application router connecting public, guest-only, and authenticated SaaS routes.
 */
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NotificationToast />
        <Routes>
          {/* Public routes */}
          <Route
            path="/"
            element={
              <PublicLayout>
                <LandingPage />
              </PublicLayout>
            }
          />
          <Route
            path="/login"
            element={
              <PublicLayout>
                <GuestRoute>
                  <LoginPage />
                </GuestRoute>
              </PublicLayout>
            }
          />
          <Route
            path="/register"
            element={
              <PublicLayout>
                <GuestRoute>
                  <RegisterPage />
                </GuestRoute>
              </PublicLayout>
            }
          />
          <Route path="/get-started" element={<Navigate to="/register" replace />} />

          {/* Protected SaaS Workspace routes */}
          <Route path="/dashboard" element={withDashboardLayout(<DashboardPage />)} />
          <Route path="/tasks" element={withDashboardLayout(<TasksPage />)} />
          <Route path="/projects" element={withDashboardLayout(<ProjectsPage />)} />
          <Route
            path="/projects/:id"
            element={withDashboardLayout(<ProjectDetailsPage />)}
          />
          <Route path="/kanban" element={withDashboardLayout(<KanbanPage />)} />
          <Route
            path="/ai-assistant"
            element={withDashboardLayout(<AIAssistantPage />)}
          />
          <Route path="/analytics" element={withDashboardLayout(<AnalyticsPage />)} />
          <Route path="/team" element={withDashboardLayout(<TeamWorkspacePage />)} />
          <Route path="/settings" element={withDashboardLayout(<SettingsPage />)} />
          <Route path="/profile" element={<Navigate to="/settings" replace />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
