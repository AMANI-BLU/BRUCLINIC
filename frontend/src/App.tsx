import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ClinicProvider }  from './context/ClinicContext';
import { ThemeProvider }   from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MaintenanceProvider, useMaintenance } from './context/MaintenanceContext';
import { NetworkProvider } from './context/NetworkContext';
import { LanguageProvider } from './context/LanguageContext';
import MaintenancePage     from './components/Maintenance/MaintenancePage';
import Layout              from './components/Layout/Layout';
import ProtectedRoute, { roleLandingPage } from './components/ProtectedRoute';
import NetworkStatusBanner from './components/NetworkStatusBanner';
import { AppBootstrapSkeleton, LoginSkeleton } from './components/AppSkeletons';
import './pages/login-skeleton.css';

import Login               from './pages/Login';
import Dashboard           from './pages/Dashboard';
import Patients            from './pages/Patients';
import Appointments        from './pages/Appointments';
import MedicalRecords      from './pages/MedicalRecords';
import Pharmacy            from './pages/Pharmacy';
import Doctors             from './pages/Doctors';
import Reports             from './pages/Reports';
import Settings            from './pages/Settings';
import StaffAccounts       from './pages/StaffAccounts';
import AdminDashboard      from './pages/dashboards/AdminDashboard';
import ReceptionDashboard  from './pages/dashboards/ReceptionDashboard';
import OpdDashboard        from './pages/dashboards/OpdDashboard';
import EmergencyDashboard  from './pages/dashboards/EmergencyDashboard';
import PharmacyDashboard   from './pages/dashboards/PharmacyDashboard';
import LaboratoryDashboard from './pages/dashboards/LaboratoryDashboard';
import SecurityCenter      from './pages/SecurityCenter';
import AdminBackup         from './pages/AdminBackup';
import PasswordChangeForm  from './components/PasswordChangeForm';
import Messages            from './pages/Messages';
import Notifications       from './pages/Notifications';
import HelpSupport         from './pages/HelpSupport';
import BannedPage          from './pages/BannedPage';
import { checkIpBanStatus } from './api/client';
import { NotificationProvider } from './context/NotificationContext';
import FormValidation from './components/AdminLTE/FormValidation';

// ── Role permission map ───────────────────────────────────────────
//
// Route permissions intentionally mirror the sidebar. A department dashboard
// belongs to that department only; typing its URL must not grant another role
// access to it.
const ROLE = {
  ADMIN_ONLY:      ['admin'],
  SYSTEM_ADMIN:    ['admin', 'ict'],
  RECEPTION_ONLY:  ['receptionist'],
  OPD_ONLY:        ['opd'],
  EMERGENCY_ONLY:  ['emergency'],
  PHARMACY_ONLY:   ['pharmacy'],
  LAB_ONLY:        ['laboratory'],
  PATIENTS:        ['admin', 'receptionist', 'opd', 'emergency'],
  APPOINTMENTS:    ['admin', 'receptionist', 'opd'],
  RECORDS:         ['admin', 'receptionist', 'opd', 'emergency', 'laboratory'],
  DOCTORS:         ['admin', 'opd'],
  ALL:             ['admin', 'ict', 'receptionist', 'opd', 'emergency', 'pharmacy', 'laboratory'],
} as const;

// ─────────────────────────────────────────────────────────────────

function AppRoutes() {
  const { token, isAuthenticated, currentUser, authLoading } = useAuth();
  const { enabled: maintenance, message: maintenanceMessage, checking: maintenanceChecking, refresh: refreshMaintenance } = useMaintenance();
  const [adminSignIn, setAdminSignIn] = useState(false);
  const [bannedInfo, setBannedInfo] = useState<{ isBanned: boolean; ip?: string; message?: string }>(() => {
    try {
      const saved = sessionStorage.getItem('bruclinic:banned_ip_state');
      return saved ? JSON.parse(saved) : { isBanned: false };
    } catch {
      return { isBanned: false };
    }
  });
  const location = useLocation();
  const isLoginRoute = location.pathname === '/login';

  useEffect(() => {
    // Probe health to check if client IP is currently banned
    void checkIpBanStatus();

    const handler = (e: Event) => {
      const customEvent = e as CustomEvent<{ isBanned: boolean; ip?: string; message?: string }>;
      const detail = customEvent.detail;
      setBannedInfo(detail);
      try {
        if (detail.isBanned) {
          sessionStorage.setItem('bruclinic:banned_ip_state', JSON.stringify(detail));
        } else {
          sessionStorage.removeItem('bruclinic:banned_ip_state');
        }
      } catch {}
    };
    window.addEventListener('bruclinic:ip-banned', handler);
    return () => window.removeEventListener('bruclinic:ip-banned', handler);
  }, []);

  useEffect(() => {
    if (!maintenance) setAdminSignIn(false);
  }, [maintenance]);

  // If this device's IP is banned by security administration, display the banned page takeover
  if (bannedInfo.isBanned || location.pathname === '/banned') {
    return (
      <BannedPage
        ip={bannedInfo.ip}
        message={bannedInfo.message}
        onClear={() => setBannedInfo({ isBanned: false })}
      />
    );
  }

  // Only a stored session is worth blocking the app for. Visitors without a
  // token go straight to the login screen, and the login route always gets a
  // login-shaped skeleton rather than the signed-in dashboard shell.
  const validatingSession = authLoading && Boolean(token);
  const checkingSessionMaintenance = maintenanceChecking && Boolean(token) && !isAuthenticated;

  if (isLoginRoute) {
    // The public route gets a login-shaped placeholder while auth state is
    // being restored, regardless of whether a token was already stored.
    if (authLoading) return <LoginSkeleton />;
  } else if (validatingSession || checkingSessionMaintenance) {
    return <AppBootstrapSkeleton />;
  }

  // Maintenance mode is a full stop for staff: no routes, data or actions.
  // Administrators and ICT keep access so they can finish the work and switch it off.
  if (maintenance && currentUser?.role !== 'admin' && currentUser?.role !== 'ict') {
    if (adminSignIn && !isAuthenticated) return <Login />;
    return (
      <MaintenancePage
        message={maintenanceMessage}
        onRefresh={refreshMaintenance}
        onAdminAccess={() => setAdminSignIn(true)}
      />
    );
  }

  const landingPage = roleLandingPage(currentUser?.role);

  if (isAuthenticated && currentUser?.mustChangePassword) {
    return <PasswordChangeForm forced />;
  }

  return (
    <Routes>
      {/* Public */}
      <Route
        path="/banned"
        element={<BannedPage ip={bannedInfo.ip} message={bannedInfo.message} onClear={() => setBannedInfo({ isBanned: false })} />}
      />
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to={landingPage} replace /> : <Login />}
      />

      {/* Protected shell — all routes inside require authentication */}
      <Route
        path="/*"
        element={
          isAuthenticated ? (
            <Layout>
              <Routes>

                {/* Generic dashboard — shows a role-appropriate summary */}
                <Route path="/" element={<Dashboard />} />

                {/* ── Role-specific dashboards ─────────────────────── */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowed={[...ROLE.ADMIN_ONLY]}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/reception"
                  element={
                    <ProtectedRoute allowed={[...ROLE.RECEPTION_ONLY]}>
                      <ReceptionDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/opd"
                  element={
                    <ProtectedRoute allowed={[...ROLE.OPD_ONLY]}>
                      <OpdDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/emergency"
                  element={
                    <ProtectedRoute allowed={[...ROLE.EMERGENCY_ONLY]}>
                      <EmergencyDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/pharmacy-board"
                  element={
                    <ProtectedRoute allowed={[...ROLE.PHARMACY_ONLY]}>
                      <PharmacyDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/laboratory"
                  element={
                    <ProtectedRoute allowed={[...ROLE.LAB_ONLY]}>
                      <LaboratoryDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* ── Admin-only management pages ──────────────────── */}
                <Route
                  path="/staff-accounts"
                  element={
                    <ProtectedRoute allowed={[...ROLE.SYSTEM_ADMIN]}>
                      <StaffAccounts />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/staff"
                  element={<Navigate to="/staff-accounts" replace />}
                />
                <Route
                  path="/security"
                  element={
                    <ProtectedRoute allowed={[...ROLE.SYSTEM_ADMIN]}>
                      <SecurityCenter />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/backup"
                  element={
                    <ProtectedRoute allowed={[...ROLE.SYSTEM_ADMIN]}>
                      <AdminBackup />
                    </ProtectedRoute>
                  }
                />

                {/* ── Clinical shared pages ────────────────────────── */}
                {/*
                  Patients: admin, receptionist, opd, emergency can all view/add patients.
                  Pharmacy and laboratory see patients via their own dashboards, not this page.
                */}
                <Route
                  path="/patients"
                  element={
                    <ProtectedRoute allowed={[...ROLE.PATIENTS]}>
                      <Patients />
                    </ProtectedRoute>
                  }
                />
                {/*
                  Appointments: admin, receptionist, opd can manage appointments.
                */}
                <Route
                  path="/appointments"
                  element={
                    <ProtectedRoute allowed={[...ROLE.APPOINTMENTS]}>
                      <Appointments />
                    </ProtectedRoute>
                  }
                />
                {/* Medical Records: the roles listed in the sidebar can access this page. */}
                <Route
                  path="/records"
                  element={
                    <ProtectedRoute allowed={[...ROLE.RECORDS]}>
                      <MedicalRecords />
                    </ProtectedRoute>
                  }
                />
                {/*
                  Pharmacy page: admin + pharmacy staff.
                */}
                <Route
                  path="/pharmacy"
                  element={
                    <ProtectedRoute allowed={['admin', 'pharmacy']}>
                      <Pharmacy />
                    </ProtectedRoute>
                  }
                />
                {/* Doctors directory: admin and OPD, matching the sidebar. */}
                <Route
                  path="/doctors"
                  element={
                    <ProtectedRoute allowed={[...ROLE.DOCTORS]}>
                      <Doctors />
                    </ProtectedRoute>
                  }
                />
                {/* Reports: admin only, matching the sidebar. */}
                <Route
                  path="/reports"
                  element={
                    <ProtectedRoute allowed={[...ROLE.ADMIN_ONLY]}>
                      <Reports />
                    </ProtectedRoute>
                  }
                />
                {/*
                  Settings: all authenticated users can manage their own settings.
                */}
                <Route
                  path="/settings"
                  element={
                    <ProtectedRoute allowed={[...ROLE.ALL]}>
                      <Settings />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/messages"
                  element={
                    <ProtectedRoute allowed={[...ROLE.ALL]}>
                      <Messages />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/notifications"
                  element={
                    <ProtectedRoute allowed={[...ROLE.ALL]}>
                      <Notifications />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/help"
                  element={
                    <ProtectedRoute allowed={[...ROLE.ALL]}>
                      <HelpSupport />
                    </ProtectedRoute>
                  }
                />

                {/* Catch-all → role home */}
                <Route path="*" element={<Navigate to={landingPage} replace />} />

              </Routes>
            </Layout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <FormValidation />
        <ThemeProvider>
          <AuthProvider>
            <NetworkProvider>
              <MaintenanceProvider>
                <ClinicProvider>
                  <NotificationProvider>
                    <AppRoutes />
                    <NetworkStatusBanner />
                  </NotificationProvider>
                </ClinicProvider>
              </MaintenanceProvider>
            </NetworkProvider>
          </AuthProvider>
        </ThemeProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
