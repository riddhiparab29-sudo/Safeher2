import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { ProtectedRoute, AdminRoute } from '@/components/ProtectedRoute';
import { AppLayout } from '@/components/layout/AppLayout';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage, SignupPage, ForgotPasswordPage } from '@/pages/auth/AuthPages';
import { DashboardPage } from '@/pages/DashboardPage';
import { SosPage } from '@/pages/SosPage';
import { AssistantPage } from '@/pages/AssistantPage';
import { SafeRoutePage } from '@/pages/SafeRoutePage';
import { ReportIncidentPage } from '@/pages/ReportIncidentPage';
import { CommunityMapPage } from '@/pages/CommunityMapPage';
import { ContactsPage } from '@/pages/ContactsPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { AdminPage } from '@/pages/AdminPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/app" element={<Navigate to="/app/dashboard" replace />} />
              <Route path="/app/dashboard" element={<ProtectedRoute><AppLayout><DashboardPage /></AppLayout></ProtectedRoute>} />
              <Route path="/app/sos" element={<ProtectedRoute><AppLayout><SosPage /></AppLayout></ProtectedRoute>} />
              <Route path="/app/assistant" element={<ProtectedRoute><AppLayout><AssistantPage /></AppLayout></ProtectedRoute>} />
              <Route path="/app/safe-route" element={<ProtectedRoute><AppLayout><SafeRoutePage /></AppLayout></ProtectedRoute>} />
              <Route path="/app/report" element={<ProtectedRoute><AppLayout><ReportIncidentPage /></AppLayout></ProtectedRoute>} />
              <Route path="/app/community-map" element={<ProtectedRoute><AppLayout><CommunityMapPage /></AppLayout></ProtectedRoute>} />
              <Route path="/app/contacts" element={<ProtectedRoute><AppLayout><ContactsPage /></AppLayout></ProtectedRoute>} />
              <Route path="/app/analytics" element={<ProtectedRoute><AppLayout><AnalyticsPage /></AppLayout></ProtectedRoute>} />
              <Route path="/app/profile" element={<ProtectedRoute><AppLayout><ProfilePage /></AppLayout></ProtectedRoute>} />
              <Route path="/app/admin" element={<AdminRoute><AppLayout><AdminPage /></AppLayout></AdminRoute>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
