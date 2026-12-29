import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  AppBar, Toolbar, Box, Drawer, IconButton, Typography, Tooltip, useMediaQuery, useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import { toast } from 'react-toastify';
import AppSidebar from './AppSidebar';

const DRAWER_WIDTH = 248;

const PAGE_NAMES = {
  '/admin/dashboard': 'Dashboard',
  '/admin/kendaraan': 'Kendaraan',
  '/admin/generate-key': 'Akses & Akun',
  '/admin/pengajuan-perbaikan': 'Pengajuan Perbaikan',
  '/admin/pengajuan-towing': 'Pengajuan Towing',
  '/admin/laporan-biaya': 'Laporan Biaya',
  '/admin/laporan-biaya-bensin': 'Laporan Biaya Bensin',
  '/driver/dashboard': 'Dashboard',
  '/driver/report': 'Laporan Kerusakan',
  '/driver/struk-bensin': 'Struk Bensin',
  '/driver/towing': 'Permintaan Towing',
  '/mekanik/dashboard': 'Job Queue',
  '/mekanik/bill': 'Riwayat Bill',
  '/mekanik/tanya-ai': 'Tanya AI',
};

export default function AppLayout({ children, hideNavigation = false }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = user?.role || 'Admin';
  const currentPage = useMemo(() => {
    if (PAGE_NAMES[location.pathname]) return PAGE_NAMES[location.pathname];
    if (location.pathname.startsWith('/mekanik/detailkerusakan')) return 'Detail Kerusakan';
    return 'Workspace';
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    toast.info('Logout berhasil');
    navigate(`/${role.toLowerCase()}/login`);
  };

  if (hideNavigation) {
    return (
      <Box sx={{ minHeight: '100vh', background: '#0B0612' }}>
        {children}
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', background: 'var(--color-bg)' }}>
      {/* Mobile AppBar */}
      {isMobile && (
        <AppBar
          position="fixed"
          elevation={0}
          sx={{
            background: '#0D1117',
            borderBottom: '1px solid #202733',
            zIndex: (t) => t.zIndex.drawer + 1,
          }}
        >
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Buka menu navigasi"
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="subtitle1" fontWeight={800} sx={{ flexGrow: 1, color: '#F1F5F9', letterSpacing: '-0.01em' }}>
              {currentPage}
            </Typography>
            <Tooltip title="Logout">
              <IconButton color="inherit" onClick={handleLogout} aria-label="Logout">
                <LogoutIcon sx={{ color: '#EF4444' }} />
              </IconButton>
            </Tooltip>
          </Toolbar>
        </AppBar>
      )}

      {/* Sidebar */}
      <Box
        component="nav"
        aria-label="Sidebar navigation"
        sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}
      >
        {isMobile ? (
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH, border: 'none' } }}
          >
            <AppSidebar
              user={user}
              role={role}
              onNavigate={() => setMobileOpen(false)}
              onLogout={handleLogout}
            />
          </Drawer>
        ) : (
          <Drawer
            variant="permanent"
            open
            sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH, border: 'none', position: 'relative' } }}
          >
            <AppSidebar user={user} role={role} onLogout={handleLogout} />
          </Drawer>
        )}
      </Box>

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          pt: isMobile ? '64px' : 0,
        }}
      >
        {!isMobile && (
          <Box
            component="header"
            sx={{
              height: 72,
              px: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid #202733',
              background: '#0D1117',
              position: 'sticky',
              top: 0,
              zIndex: 20,
            }}
          >
            <Box>
              <Typography sx={{ color: '#64748B', fontSize: '0.68rem', fontFamily: '"IBM Plex Mono", monospace', letterSpacing: '0.09em', textTransform: 'uppercase', mb: 0.25 }}>
                Sagara / {role}
              </Typography>
              <Typography variant="h6" fontWeight={800} sx={{ color: '#F1F5F9', lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                {currentPage}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ px: 1.25, py: 0.55, border: '1px solid #26303D', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Box sx={{ width: 7, height: 7, borderRadius: '50%', background: '#3FB950' }} />
                <Typography sx={{ color: '#94A3B8', fontSize: '0.72rem', fontFamily: '"IBM Plex Mono", monospace' }}>SYSTEM ONLINE</Typography>
              </Box>
              <Tooltip title="Logout">
                <IconButton onClick={handleLogout} aria-label="Logout" sx={{ color: '#98A2B3', border: '1px solid #26303D', borderRadius: '6px' }}>
                  <LogoutIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        )}
        {children}
      </Box>
    </Box>
  );
}

// [Commit 8/15] Konstanta lebar sidebar navigasi desktop (pixel)
export const SIDEBAR_WIDTH_DESKTOP = 256;

// [Commit 9/15] Helper pengecekan rute aktif untuk styling highlight menu navigasi
export const isRouteActive = (currentPath, targetPath) => currentPath === targetPath;

// [Commit 10/15] Pesan toast konfirmasi saat pengguna berhasil logout dari aplikasi
export const LOGOUT_TOAST_MESSAGE = 'Anda telah berhasil logout';
