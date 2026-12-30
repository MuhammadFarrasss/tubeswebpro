import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Avatar, Box, Button, IconButton, Menu, MenuItem, Tooltip, Typography,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import LogoutIcon from '@mui/icons-material/Logout';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/useAuthContext';

const ADMIN_NAV = [
  { label: 'Dashboard', path: '/admin/dashboard' },
  { label: 'Generate Key', path: '/admin/generate-key' },
  { label: 'Kendaraan', path: '/admin/kendaraan' },
  {
    key: 'pengajuan',
    label: 'Pengajuan',
    children: [
      { label: 'Pengajuan Perbaikan', path: '/admin/pengajuan-perbaikan' },
      { label: 'Pengajuan Towing', path: '/admin/pengajuan-towing' },
    ],
  },
  {
    key: 'laporan',
    label: 'Laporan Biaya',
    children: [
      { label: 'Biaya Servis', path: '/admin/laporan-biaya' },
      { label: 'Biaya Bensin', path: '/admin/laporan-biaya-bensin' },
    ],
  },
];

export default function AdminTopBar({ activePath }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [openMenu, setOpenMenu] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleLogout = () => {
    logout();
    toast.info('Logout berhasil');
    navigate('/admin/login');
  };

  const handleDropdownOpen = (key, event) => {
    setOpenMenu(key);
    setAnchorEl(event.currentTarget);
  };

  const handleDropdownClose = () => {
    setOpenMenu(null);
    setAnchorEl(null);
  };

  const handleDropdownSelect = (child) => {
    handleDropdownClose();
    navigate(child.path);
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
            if (item.children) {
              const isOpen = openMenu === item.key;
              const isActive = item.children.some((child) => child.path === activePath);
              const isHighlighted = isActive || isOpen;
              const buttonId = `admin-${item.key}-button`;
              const menuId = `admin-${item.key}-menu`;

              return (
                <React.Fragment key={item.key}>
                  <Button
                    id={buttonId}
                    aria-controls={isOpen ? menuId : undefined}
                    aria-haspopup="true"
                    aria-expanded={isOpen ? 'true' : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(event) => handleDropdownOpen(item.key, event)}
                    endIcon={(
                      <KeyboardArrowDownIcon
                        sx={{
                          fontSize: '1.1rem !important',
                          transition: 'transform 180ms ease',
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        }}
                      />
                    )}
                    sx={{
                      flexShrink: 0,
                      minWidth: 0,
                      px: { xs: 1.15, sm: 1.65 },
                      py: 0.75,
                      borderRadius: '999px',
                      textTransform: 'none',
                      color: isHighlighted ? '#FFFFFF' : '#C9C0D0',
                      background: isHighlighted
                        ? 'linear-gradient(100deg, #64112B, #4A0D20)'
                        : 'transparent',
                      boxShadow: isHighlighted
                        ? '0 0 22px rgba(176, 30, 68, 0.38)'
                        : 'none',
                      fontSize: '0.88rem',
                      fontWeight: isHighlighted ? 750 : 550,
                      '&:hover': {
                        background: isHighlighted
                          ? 'linear-gradient(100deg, #741533, #551025)'
                          : 'rgba(255,255,255,0.06)',
                      },
                    }}
                  >
                    {item.label}
                  </Button>
                  <Menu
                    id={menuId}
                    anchorEl={anchorEl}
                    open={isOpen}
                    onClose={handleDropdownClose}
                    MenuListProps={{ 'aria-labelledby': buttonId, sx: { py: 0.85 } }}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                    slotProps={{
                      paper: {
                        sx: {
                          mt: 1.25,
                          minWidth: 220,
                          borderRadius: '16px',
                          background: '#1E1A2D',
                          border: '1px solid rgba(255,255,255,0.08)',
                          boxShadow: '0 20px 44px rgba(0,0,0,0.52)',
                          overflow: 'hidden',
                        },
                      },
                    }}
                  >
                    {item.children.map((child) => {
                      const isChildActive = child.path === activePath;
                      return (
                        <MenuItem
                          key={child.path}
                          onClick={() => handleDropdownSelect(child)}
                          selected={isChildActive}
                          sx={{
                            px: 2.5,
                            py: 1.35,
                            fontSize: '0.94rem',
                            fontWeight: isChildActive ? 700 : 600,
                            color: isChildActive ? '#FFFFFF' : '#D6CEE0',
                            '&:hover': {
                              background: 'rgba(255,255,255,0.06)',
                              color: '#FFFFFF',
                            },
                            '&.Mui-selected': {
                              background: 'rgba(170,38,76,0.16)',
                              '&:hover': { background: 'rgba(170,38,76,0.24)' },
                            },
                          }}
                        >
                          {child.label}
                        </MenuItem>
                      );
                    })}
                  </Menu>
                </React.Fragment>
              );
            }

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
                  textTransform: 'none',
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
