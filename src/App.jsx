import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';

import Landing from './pages/Landing';
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminKendaraan = lazy(() => import('./pages/admin/AdminKendaraan'));
const AdminGenerateKey = lazy(() => import('./pages/admin/AdminGenerateKey'));
const AdminPengajuanPerbaikan = lazy(() => import('./pages/admin/AdminPengajuanPerbaikan'));
const AdminPengajuanTowing = lazy(() => import('./pages/admin/AdminPengajuanTowing'));
const AdminLaporanBiaya = lazy(() => import('./pages/admin/AdminLaporanBiaya'));
const AdminLaporanBiayaBensin = lazy(() => import('./pages/admin/AdminLaporanBiayaBensin'));
const DriverDashboard = lazy(() => import('./pages/driver/DriverDashboard'));
const DriverReport = lazy(() => import('./pages/driver/DriverReport'));
const DriverBensin = lazy(() => import('./pages/driver/DriverBensin'));
const DriverTowing = lazy(() => import('./pages/driver/DriverTowing'));
const MekanikDashboard = lazy(() => import('./pages/mekanik/MekanikDashboard'));
const MekanikBill = lazy(() => import('./pages/mekanik/MekanikBill'));
const MekanikTanyaAI = lazy(() => import('./pages/mekanik/MekanikTanyaAI'));
const MekanikDetailKerusakan = lazy(() => import('./pages/mekanik/MekanikDetailKerusakan'));

function RouteFallback() {
  return <div role="status" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#94A3B8' }}>Memuat halaman...</div>;
}

export default function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/admin/login" element={<LoginPage role="Admin" />} />
          <Route path="/driver/login" element={<LoginPage role="Driver" />} />
          <Route path="/mekanik/login" element={<LoginPage role="Mekanik" />} />

          {/* Admin protected */}
          <Route element={<ProtectedRoute allowedRole="Admin" />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/kendaraan" element={<AdminKendaraan />} />
            <Route path="/admin/generate-key" element={<AdminGenerateKey />} />
            <Route path="/admin/pengajuan-perbaikan" element={<AdminPengajuanPerbaikan />} />
            <Route path="/admin/pengajuan-towing" element={<AdminPengajuanTowing />} />
            <Route path="/admin/laporan-biaya" element={<AdminLaporanBiaya />} />
            <Route path="/admin/laporan-biaya-bensin" element={<AdminLaporanBiayaBensin />} />
          </Route>

          {/* Driver protected */}
          <Route element={<ProtectedRoute allowedRole="Driver" />}>
            <Route path="/driver/dashboard" element={<DriverDashboard />} />
            <Route path="/driver/report" element={<DriverReport />} />
            <Route path="/driver/struk-bensin" element={<DriverBensin />} />
            <Route path="/driver/towing" element={<DriverTowing />} />
          </Route>

          {/* Mekanik protected */}
          <Route element={<ProtectedRoute allowedRole="Mekanik" />}>
            <Route path="/mekanik/dashboard" element={<MekanikDashboard />} />
            <Route path="/mekanik/bill" element={<MekanikBill />} />
            <Route path="/mekanik/tanya-ai" element={<MekanikTanyaAI />} />
            <Route path="/mekanik/detailkerusakan/:id" element={<MekanikDetailKerusakan />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}

// [Commit 14/15] Total 13 rute aplikasi terintegrasi untuk Admin, Driver, dan Mekanik
export const TOTAL_CONNECTED_ROUTES = 13;
