import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { AdminLayout } from '../components/admin/AdminLayout';

// Guest Pages (Eagerly loaded for high-speed mobile performance)
import { ReviewPage } from '../pages/guest/ReviewPage';
import { ReviewSuccessPage } from '../pages/guest/ReviewSuccessPage';
import { QRDownloadPage } from '../pages/guest/QRDownloadPage';
import { AdminLoginPage } from '../pages/admin/AdminLoginPage';

// Admin Pages (Lazy loaded for optimal code splitting & performance)
const AdminDashboardPage = lazy(() =>
  import('../pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const QRCodesPage = lazy(() =>
  import('../pages/admin/QRCodesPage').then((m) => ({ default: m.QRCodesPage }))
);
const FeedbackPage = lazy(() =>
  import('../pages/admin/FeedbackPage').then((m) => ({ default: m.FeedbackPage }))
);
const AnalyticsPage = lazy(() =>
  import('../pages/admin/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);
const HotelProfilePage = lazy(() =>
  import('../pages/admin/HotelProfilePage').then((m) => ({ default: m.HotelProfilePage }))
);
const SettingsPage = lazy(() =>
  import('../pages/admin/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

const AdminSuspenseFallback = () => (
  <div className="h-64 flex flex-col items-center justify-center space-y-3">
    <div className="w-10 h-10 border-4 border-[#2563EB]/20 border-t-[#2563EB] rounded-full animate-spin" />
    <span className="text-xs text-[#64748B] font-medium">Loading management portal...</span>
  </div>
);

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Guest-Facing Routes */}
      <Route path="/" element={<ReviewPage />} />
      <Route path="/review" element={<ReviewPage />} />
      <Route path="/review/success" element={<ReviewSuccessPage />} />
      <Route path="/qr" element={<QRDownloadPage />} />

      {/* Admin Authentication (accessible only via URL directly: /login or /admin/login) */}
      <Route path="/login" element={<AdminLoginPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* Admin Dashboard Protected Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route
          path="dashboard"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <AdminDashboardPage />
            </Suspense>
          }
        />
        <Route
          path="qr-codes"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <QRCodesPage />
            </Suspense>
          }
        />
        <Route
          path="feedback"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <FeedbackPage />
            </Suspense>
          }
        />
        <Route
          path="analytics"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <AnalyticsPage />
            </Suspense>
          }
        />
        <Route
          path="hotel-profile"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <HotelProfilePage />
            </Suspense>
          }
        />
        <Route
          path="settings"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <SettingsPage />
            </Suspense>
          }
        />
      </Route>

      {/* Fallback to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
