import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

import HomePage from './pages/public/HomePage';
import PublicEventPage from './pages/public/PublicEventPage';
import ConfirmationPage from './pages/public/ConfirmationPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';

import OverviewPage from './pages/dashboard/OverviewPage';
import RegistrationsPage from './pages/dashboard/RegistrationsPage';
import ProfilePage from './pages/dashboard/ProfilePage';
import SettingsPage from './pages/dashboard/SettingsPage';

import EventsListPage from './pages/events/EventsListPage';
import EventFormPage from './pages/events/EventFormPage';
import EventManagePage from './pages/events/EventManagePage';
import LandingPageBuilderPage from './pages/events/LandingPageBuilderPage';
import FormBuilderPage from './pages/events/FormBuilderPage';
import TicketBuilderPage from './pages/events/TicketBuilderPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: '10px',
              background: '#0f172a',
              color: '#f8fafc',
              fontSize: '13px',
            },
          }}
        />
        <Routes>
          {/* Public Marketing & Auth Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
          </Route>

          {/* Standalone Public Event Landing Page & Confirmation */}
          <Route path="/event/:slug" element={<PublicEventPage />} />
          <Route
            path="/event/:slug/confirmation/:registrationId"
            element={<ConfirmationPage />}
          />

          {/* Protected Organization Dashboard */}
          <Route
            element={<ProtectedRoute allowedRole="organization" redirectTo="/login" />}
          >
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<OverviewPage />} />
              <Route path="events" element={<EventsListPage />} />
              <Route path="events/create" element={<EventFormPage />} />
              <Route path="events/:id" element={<EventManagePage />} />
              <Route path="events/:id/edit" element={<EventFormPage />} />
              <Route path="events/:id/landing-page" element={<LandingPageBuilderPage />} />
              <Route path="events/:id/form-builder" element={<FormBuilderPage />} />
              <Route path="events/:id/tickets" element={<TicketBuilderPage />} />
              <Route path="registrations" element={<RegistrationsPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* Protected Admin Console */}
          <Route
            element={<ProtectedRoute allowedRole="admin" redirectTo="/admin/login" />}
          >
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
