import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Box, Button, IconButton, Tooltip, Typography } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';

const ADMIN_NAV = [
  { label: 'Dashboard', path: '/admin/dashboard' },
  { label: 'Generate Key', path: '/admin/generate-key' },
  { label: 'Kendaraan', path: '/admin/kendaraan' },
  { label: 'Pengajuan', path: '/admin/pengajuan-perbaikan' },
  { label: 'Laporan Biaya', path: '/admin/laporan-biaya' },
];

export default function AdminTopBar({ activePath }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.info('Logout berhasil');
    navigate('/admin/login');
  };

  return (
    <Box component="header" sx={{ maxWidth: 1180, mx: 'auto', pt: { xs: 1.5, md: 2 }, px: { xs: 1.5, sm: 2 } }}>
      <Box sx={{
        minHeight: 60,
        px: { xs: 1.25, sm: 2 },
        py: { xs: 1, md: 0 },
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 1,
        border: '1px solid rgba(255,117,146,0.15)',
        borderRadius: '999px',
        background: 'rgba(31,23,45,0.88)',
        backdropFilter: 'blur(14px)',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: { xs: '1 1 auto', md: '0 0 auto' }, minWidth: 0 }}>
          <Box sx={{
            width: 34,
            height: 34,
            borderRadius: '11px',
            border: '1px solid rgba(255,91,117,0.22)',
            display: 'grid',
            placeItems: 'center',
            color: '#56B8FF',
            fontSize: '0.68rem',
            fontWeight: 900,
            fontStyle: 'italic',
          }}>
            STU
          </Box>
          <Typography noWrap sx={{ color: '#F8F3FA', fontSize: '1rem', fontWeight: 750 }}>
            Sagara Daily Checkup
          </Typography>
        </Box>

        <Box component="nav" aria-label="Navigasi admin" sx={{
          order: { xs: 3, md: 0 },
          flex: { xs: '1 0 100%', md: '1 1 auto' },
          display: 'flex',
          justifyContent: { xs: 'flex-start', md: 'center' },
          gap: 0.35,
          overflowX: 'auto',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}>
          {ADMIN_NAV.map((item) => {
            const isActive = item.path === activePath;
            return (
              <Button
                key={item.path}
                onClick={() => navigate(item.path)}
                aria-current={isActive ? 'page' : undefined}
                sx={{
                  flexShrink: 0,
                  minWidth: 0,
                  px: { xs: 1.15, sm: 1.5 },
                  py: 0.75,
                  borderRadius: '999px',
                  color: isActive ? '#FFFFFF' : '#C9C0D0',
                  background: isActive ? 'linear-gradient(100deg,#A6204A,#6D1636)' : 'transparent',
                  fontSize: '0.88rem',
                  fontWeight: isActive ? 750 : 550,
                  '&:hover': { background: isActive ? '#8D1C40' : 'rgba(255,255,255,0.06)' },
                }}
              >
                {item.label}
              </Button>
            );
          })}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, ml: { xs: 'auto', md: 0 }, flexShrink: 0 }}>
          <Avatar sx={{
            width: 32,
            height: 32,
            border: '1px solid rgba(255,255,255,0.25)',
            bgcolor: '#34334A',
            color: '#F7E9F0',
            fontSize: '0.78rem',
            fontWeight: 800,
          }}>
            {user?.username?.slice(0, 2)?.toUpperCase() || 'AD'}
          </Avatar>
          <Box sx={{ display: { xs: 'none', sm: 'block' }, minWidth: 0 }}>
            <Typography noWrap sx={{ maxWidth: 120, color: '#F7F1F8', fontSize: '0.85rem', fontWeight: 700 }}>
              {user?.username || 'Admin'}
            </Typography>
            <Typography sx={{ color: '#E57891', fontSize: '0.76rem', lineHeight: 1 }}>Online</Typography>
          </Box>
          <Tooltip title="Logout">
            <IconButton onClick={handleLogout} aria-label="Logout" size="small" sx={{ color: '#C8BED0' }}>
              <LogoutIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );
}
