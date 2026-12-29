import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Avatar, Box, Divider, List, ListItem, ListItemButton, ListItemIcon,
  ListItemText, Typography,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import KeyIcon from '@mui/icons-material/Key';
import BuildIcon from '@mui/icons-material/Build';
import ReceiptIcon from '@mui/icons-material/Receipt';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import TireRepairIcon from '@mui/icons-material/TireRepair';
import ReportIcon from '@mui/icons-material/Report';
import LogoutIcon from '@mui/icons-material/Logout';

const navConfig = {
  Admin: [
    { label: 'Dashboard', path: '/admin/dashboard', icon: <DashboardIcon /> },
    { label: 'Kendaraan', path: '/admin/kendaraan', icon: <DirectionsCarIcon /> },
    { label: 'Akses & Akun', path: '/admin/generate-key', icon: <KeyIcon /> },
    { label: 'Pengajuan Perbaikan', path: '/admin/pengajuan-perbaikan', icon: <BuildIcon /> },
    { label: 'Laporan Biaya', path: '/admin/laporan-biaya', icon: <ReceiptIcon /> },
  ],
  Driver: [
    { label: 'Dashboard', path: '/driver/dashboard', icon: <DashboardIcon /> },
    { label: 'Laporan Kerusakan', path: '/driver/report', icon: <ReportIcon /> },
    { label: 'Struk Bensin', path: '/driver/struk-bensin', icon: <LocalGasStationIcon /> },
    { label: 'Permintaan Towing', path: '/driver/towing', icon: <TireRepairIcon /> },
  ],
  Mekanik: [
    { label: 'Job Queue', path: '/mekanik/dashboard', icon: <DashboardIcon /> },
  ],
};

export default function AppSidebar({ user, role, onNavigate, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const nav = navConfig[role] || [];

  const navigateTo = (path) => {
    navigate(path);
    onNavigate?.();
  };

  return (
    <Box sx={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: '#0D1117',
      borderRight: '1px solid #202733',
    }}>
      <Box sx={{ height: 72, px: 2.5, display: 'flex', alignItems: 'center', borderBottom: '1px solid #202733' }}>
        <Box sx={{ width: 36, height: 36, borderRadius: '6px', background: '#C62E22', display: 'grid', placeItems: 'center', mr: 1.25 }}>
          <DirectionsCarIcon sx={{ color: '#FFFFFF', fontSize: 20 }} />
        </Box>
        <Box>
          <Typography sx={{ color: '#F1F5F9', fontSize: '0.92rem', fontWeight: 850, lineHeight: 1.05, letterSpacing: '0.08em' }}>
            SAGARA
          </Typography>
          <Typography sx={{ color: '#64748B', fontSize: '0.58rem', fontFamily: '"IBM Plex Mono", monospace', letterSpacing: '0.14em', mt: 0.5 }}>
            FLEET OPS
          </Typography>
        </Box>
      </Box>

      <Box sx={{ px: 2, pt: 2, pb: 1.5 }}>
        <Typography sx={{ px: 0.75, mb: 1, color: '#536173', fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.12em' }}>
          WORKSPACE
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, p: 1, border: '1px solid #202733', borderRadius: '6px', background: '#11161D' }}>
          <Avatar sx={{ width: 34, height: 34, borderRadius: '5px', background: '#C62E22', fontSize: '0.78rem', fontWeight: 800, color: '#FFFFFF' }}>
            {user?.username?.[0]?.toUpperCase() || 'U'}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography noWrap sx={{ color: '#E5E7EB', fontSize: '0.78rem', fontWeight: 700 }}>{user?.username || 'User'}</Typography>
            <Typography sx={{ color: '#7F8A99', fontSize: '0.64rem', fontFamily: '"IBM Plex Mono", monospace', mt: 0.15 }}>{role?.toUpperCase()}</Typography>
          </Box>
          <Box sx={{ width: 6, height: 6, borderRadius: '50%', background: '#3FB950', mr: 0.25 }} />
        </Box>
      </Box>

      <Divider sx={{ borderColor: '#202733', mx: 2, my: 0.5 }} />

      <List component="nav" aria-label="Main navigation" sx={{ px: 1.5, pt: 1, flex: 1 }}>
        {nav.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.35 }}>
              <ListItemButton
                onClick={() => navigateTo(item.path)}
                aria-current={isActive ? 'page' : undefined}
                sx={{
                  borderRadius: '5px',
                  minHeight: 44,
                  px: 1.25,
                  border: '1px solid transparent',
                  borderLeft: isActive ? '3px solid #C62E22' : '3px solid transparent',
                  background: isActive ? 'rgba(198,46,34,0.10)' : 'transparent',
                  '&:hover': { background: '#171C24', borderColor: '#293240' },
                }}
              >
                <ListItemIcon sx={{ minWidth: 34, color: isActive ? '#F16A5D' : '#738096' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontSize: '0.78rem',
                    fontWeight: isActive ? 800 : 550,
                    color: isActive ? '#F1F5F9' : '#99A4B4',
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ borderColor: '#202733', mx: 2 }} />
      <Box sx={{ p: 1.5 }}>
        <ListItemButton
          onClick={onLogout}
          sx={{ borderRadius: '5px', minHeight: 42, px: 1.25, color: '#D77A70', '&:hover': { background: 'rgba(198,46,34,0.08)' } }}
          aria-label="Logout dari aplikasi"
        >
          <ListItemIcon sx={{ minWidth: 34, color: '#D77A70' }}><LogoutIcon /></ListItemIcon>
          <ListItemText primary="Logout" primaryTypographyProps={{ fontSize: '0.78rem', fontWeight: 700, color: '#D77A70' }} />
        </ListItemButton>
      </Box>
    </Box>
  );
}
