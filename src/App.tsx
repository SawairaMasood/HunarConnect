import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { AppLayout } from './layouts/AppLayout';
import { AdminDashboard } from './pages/AdminDashboard';
import { AiAssistantPage } from './pages/AiAssistantPage';
import {
  AdminSetupPage,
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
} from './pages/AuthPages';
import { CategoriesPage } from './pages/CategoriesPage';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { DiscoverPage } from './pages/DiscoverPage';
import { AboutPage, ContactPage, LegalPage, OfflineFallbackPage } from './pages/InfoPages';
import { LandingPage } from './pages/LandingPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { MessagesPage } from './pages/MessagesPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { OpportunityDetailPage } from './pages/OpportunityDetailPage';
import { OrganizationsPage } from './pages/OrganizationsPage';
import { SettingsPage } from './pages/SettingsPage';
import { TrainingDetailPage } from './pages/TrainingDetailPage';
import { TrainingPage } from './pages/TrainingPage';
import { WorkerDashboard } from './pages/WorkerDashboard';
import { WorkerProfilePage } from './pages/WorkerProfilePage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30 * 1000,
    },
  },
});

const RequireAuth: React.FC<{ children: React.ReactNode; roles?: string[] }> = ({
  children,
  roles,
}) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-[#5A5363]">
        Loading session...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const RoleAwareDashboard: React.FC = () => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-[#5A5363]">
        Loading workspace...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'CUSTOMER' || user.role === 'PROVIDER') {
    return <Navigate to="/customer/dashboard" replace />;
  }
  if (user.role === 'ADMIN') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <WorkerDashboard initialTab="overview" />;
};

const LegacyWorkerRedirect: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={id ? `/talent/${id}` : '/talent'} replace />;
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <LanguageProvider>
          <AuthProvider>
            <BrowserRouter>
              <AppLayout>
                <Routes>
                  {/* Primary Public Routes */}
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/discover" element={<DiscoverPage />} />
                  <Route path="/talent" element={<MarketplacePage />} />
                  <Route path="/talent/:id" element={<WorkerProfilePage />} />
                  <Route path="/categories" element={<CategoriesPage />} />
                  <Route path="/categories/:slug" element={<MarketplacePage />} />
                  <Route path="/opportunities" element={<OpportunitiesPage />} />
                  <Route path="/opportunities/:id" element={<OpportunityDetailPage />} />
                  <Route path="/training" element={<TrainingPage />} />
                  <Route path="/training/:id" element={<TrainingDetailPage />} />
                  <Route path="/organizations" element={<OrganizationsPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />

                  {/* Legal & Offline */}
                  <Route path="/legal/privacy" element={<LegalPage section="privacy" />} />
                  <Route path="/legal/terms" element={<LegalPage section="terms" />} />
                  <Route path="/legal/safety" element={<LegalPage section="safety" />} />
                  <Route path="/legal/community" element={<LegalPage section="community" />} />
                  <Route path="/offline" element={<OfflineFallbackPage />} />

                  {/* Auth */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/admin-setup" element={<AdminSetupPage />} />

                  {/* Authenticated Workspaces */}
                  <Route
                    path="/onboarding"
                    element={
                      <RequireAuth roles={['WORKER', 'ADMIN']}>
                        <OnboardingPage />
                      </RequireAuth>
                    }
                  />
                  <Route path="/dashboard" element={<RoleAwareDashboard />} />
                  <Route
                    path="/dashboard/profile"
                    element={
                      <RequireAuth roles={['WORKER', 'ADMIN']}>
                        <WorkerDashboard initialTab="profile" />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/dashboard/services"
                    element={
                      <RequireAuth roles={['WORKER', 'ADMIN']}>
                        <WorkerDashboard initialTab="services" />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/dashboard/portfolio"
                    element={
                      <RequireAuth roles={['WORKER', 'ADMIN']}>
                        <WorkerDashboard initialTab="portfolio" />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/dashboard/applications"
                    element={
                      <RequireAuth roles={['WORKER', 'ADMIN']}>
                        <WorkerDashboard initialTab="requests" />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/dashboard/messages"
                    element={
                      <RequireAuth>
                        <MessagesPage />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/dashboard/notifications"
                    element={
                      <RequireAuth>
                        <NotificationsPage />
                      </RequireAuth>
                    }
                  />
                  <Route path="/dashboard/ai-assistant" element={<AiAssistantPage />} />
                  <Route
                    path="/customer/dashboard"
                    element={
                      <RequireAuth roles={['CUSTOMER', 'ADMIN', 'PROVIDER']}>
                        <CustomerDashboard />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/admin/dashboard"
                    element={
                      <RequireAuth roles={['ADMIN']}>
                        <AdminDashboard />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <RequireAuth>
                        <SettingsPage />
                      </RequireAuth>
                    }
                  />

                  {/* Backwards-compatible legacy aliases */}
                  <Route path="/workers" element={<Navigate to="/talent" replace />} />
                  <Route path="/workers/:id" element={<LegacyWorkerRedirect />} />
                  <Route path="/skills" element={<Navigate to="/categories" replace />} />
                  <Route path="/dashboard/worker" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard/customer" element={<Navigate to="/customer/dashboard" replace />} />
                  <Route path="/messages" element={<Navigate to="/dashboard/messages" replace />} />
                  <Route path="/notifications" element={<Navigate to="/dashboard/notifications" replace />} />
                  <Route path="/ai-assistant" element={<AiAssistantPage />} />
                  <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </AppLayout>
            </BrowserRouter>
          </AuthProvider>
        </LanguageProvider>
      </QueryClientProvider>
    </MotionConfig>
  );
}
