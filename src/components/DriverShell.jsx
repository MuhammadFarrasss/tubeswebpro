import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Avatar,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Button,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import LocalGasStationOutlinedIcon from '@mui/icons-material/LocalGasStationOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/useAuthContext';

const DRIVER_NAV = [
  { label: 'Beranda', shortLabel: 'Beranda', path: '/driver/dashboard', icon: DashboardOutlinedIcon },
  { label: 'Lapor Kerusakan', shortLabel: 'Lapor', path: '/driver/report', icon: BuildOutlinedIcon },
  { label: 'Struk Bensin', shortLabel: 'Bensin', path: '/driver/struk-bensin', icon: LocalGasStationOutlinedIcon },
  { label: 'Towing', shortLabel: 'Towing', path: '/driver/towing', icon: LocalShippingOutlinedIcon },
];

export default function DriverShell({ activePath, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.info('Logout berhasil');
    navigate('/driver/login');
  };

  const activeNavValue = DRIVER_NAV.some((item) => item.path === activePath) ? activePath : false;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background:
          'radial-gradient(ellipse at 100% 0%, rgba(119,17,48,0.34), transparent 34%), radial-gradient(ellipse at 0% 58%, rgba(105,22,48,0.2), transparent 32%), #0B0612',
      }}
    >
      {/* Desktop floating pill top bar */}
      <Box
        component="header"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: '100%',
          maxWidth: 1120,
          mx: 'auto',
          pt: 2,
          px: 2.5,
        }}
      >
        <Box
          sx={{
            minHeight: 60,
            px: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            border: '1px solid rgba(255,117,146,0.15)',
            borderRadius: '999px',
            background: 'rgba(31,23,45,0.88)',
            backdropFilter: 'blur(14px)',
          }}
        >
          {/* Brand */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
            <Box
              sx={{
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
              }}
            >
              STU
            </Box>
            <Typography noWrap sx={{ color: '#F8F3FA', fontSize: '0.98rem', fontWeight: 750 }}>
              Sagara Daily Checkup
            </Typography>
          </Box>

          {/* Center nav */}
          <Box
            component="nav"
            aria-label="Navigasi driver"
            sx={{
              flex: 1,
              display: 'flex',
              justifyContent: 'center',
              gap: 0.4,
            }}
          >
            {DRIVER_NAV.map((item) => {
              const isActive = item.path === activePath;
              return (
                <Button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  sx={{
                    flexShrink: 0,
                    minWidth: 0,
                    px: 1.65,
                    py: 0.75,
                    borderRadius: '999px',
                    textTransform: 'none',
                    fontSize: '0.88rem',
                    fontWeight: isActive ? 750 : 550,
                    color: isActive ? '#FFFFFF' : '#C9C0D0',
                    background: isActive
                      ? 'linear-gradient(100deg, #7A1533, #520E24)'
                      : 'transparent',
                    boxShadow: isActive ? '0 0 22px rgba(176,30,68,0.34)' : 'none',
                    '&:hover': {
                      background: isActive
                        ? 'linear-gradient(100deg, #8D1A3C, #5E1129)'
                        : 'rgba(255,255,255,0.06)',
                    },
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Box>

          {/* Profile & Logout */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.9, flexShrink: 0 }}>
            <Avatar
              src={user?.gambar || undefined}
              alt={user?.username || 'Driver'}
              sx={{
                width: 32,
                height: 32,
                border: '1px solid rgba(255,255,255,0.24)',
                bgcolor: '#34334A',
                color: '#F7E9F0',
                fontSize: '0.78rem',
                fontWeight: 800,
              }}
            >
              {user?.username?.slice(0, 2)?.toUpperCase() || 'DR'}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography noWrap sx={{ maxWidth: 120, color: '#F7F1F8', fontSize: '0.84rem', fontWeight: 700, lineHeight: 1.2 }}>
                {user?.username || 'Driver'}
              </Typography>
              <Typography sx={{ color: '#E57891', fontSize: '0.72rem', lineHeight: 1 }}>
                Driver
              </Typography>
            </Box>
            <Tooltip title="Logout">
              <IconButton onClick={handleLogout} aria-label="Logout" size="small" sx={{ color: '#C8BED0' }}>
                <LogoutIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>

      {/* Mobile slim sticky header */}
      <Box
        component="header"
        sx={{
          display: { xs: 'flex', md: 'none' },
          position: 'sticky',
          top: 0,
          zIndex: 30,
          height: 58,
          px: 2,
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255,117,146,0.14)',
          background: 'rgba(20,13,30,0.94)',
          backdropFilter: 'blur(14px)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
          <Box
            sx={{
              width: 30,
              height: 30,
              borderRadius: '9px',
              border: '1px solid rgba(255,91,117,0.26)',
              display: 'grid',
              placeItems: 'center',
              color: '#56B8FF',
              fontSize: '0.62rem',
              fontWeight: 900,
              fontStyle: 'italic',
              flexShrink: 0,
            }}
          >
            STU
          </Box>
          <Typography noWrap sx={{ color: '#F8F3FA', fontSize: '0.92rem', fontWeight: 750 }}>
            Sagara Checkup
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
          <Avatar
            src={user?.gambar || undefined}
            alt={user?.username || 'Driver'}
            sx={{
              width: 28,
              height: 28,
              border: '1px solid rgba(255,255,255,0.22)',
              bgcolor: '#34334A',
              color: '#F7E9F0',
              fontSize: '0.7rem',
              fontWeight: 800,
            }}
          >
            {user?.username?.slice(0, 1)?.toUpperCase() || 'D'}
          </Avatar>
          <Tooltip title="Logout">
            <IconButton
              onClick={handleLogout}
              aria-label="Logout"
              size="small"
              sx={{
                color: '#E78A92',
                border: '1px solid rgba(255,110,137,0.2)',
                borderRadius: '8px',
                p: 0.6,
              }}
            >
              <LogoutIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flex: 1,
          width: '100%',
          maxWidth: 1120,
          mx: 'auto',
          px: { xs: 2, sm: 2.5 },
          pt: { xs: 2.25, md: 3 },
          pb: { xs: '88px', md: 6 },
        }}
      >
        {children}
      </Box>

      {/* Mobile thumb-zone bottom navigation */}
      <Box
        component="nav"
        aria-label="Navigasi bawah driver"
        sx={{
          display: { xs: 'block', md: 'none' },
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 35,
          borderTop: '1px solid rgba(255,117,146,0.16)',
          background: 'rgba(18,12,26,0.96)',
          backdropFilter: 'blur(16px)',
          pb: 'env(safe-area-inset-bottom)',
        }}
      >
        <BottomNavigation
          showLabels
          value={activeNavValue}
          onChange={(_event, nextPath) => {
            if (nextPath) navigate(nextPath);
          }}
          sx={{
            height: 64,
            background: 'transparent',
            '& .MuiBottomNavigationAction-root': {
              color: '#8E8699',
              minWidth: 0,
              py: 1,
              '& .MuiBottomNavigationAction-label': {
                fontSize: '0.68rem',
                fontWeight: 600,
                mt: 0.35,
                '&.Mui-selected': {
                  fontSize: '0.68rem',
                  fontWeight: 750,
                },
              },
              '&.Mui-selected': {
                color: '#FF7A7A',
              },
            },
          }}
        >
          {DRIVER_NAV.map((item) => {
            const IconComp = item.icon;
            return (
              <BottomNavigationAction
                key={item.path}
                label={item.shortLabel}
                value={item.path}
                icon={<IconComp sx={{ fontSize: 22 }} />}
              />
            );
          })}
        </BottomNavigation>
      </Box>
    </Box>
  );
}

