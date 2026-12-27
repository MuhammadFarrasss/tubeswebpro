import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  Avatar, Box, Button, Card, CardActionArea, IconButton, Skeleton, Tooltip, Typography,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import BoltIcon from '@mui/icons-material/Bolt';
import BuildIcon from '@mui/icons-material/Build';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import KeyIcon from '@mui/icons-material/Key';
import LogoutIcon from '@mui/icons-material/Logout';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import SearchIcon from '@mui/icons-material/Search';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { useAuth } from '../../contexts/AuthContext';
import AppLayout from '../../components/AppLayout';
import { dashboardService } from '../../services/api';

const DASHBOARD_NAV = [
  { label: 'Dashboard', path: '/admin/dashboard' },
  { label: 'Generate Key', path: '/admin/generate-key' },
  { label: 'Kendaraan', path: '/admin/kendaraan' },
  { label: 'Pengajuan', path: '/admin/pengajuan-perbaikan' },
  { label: 'Laporan Biaya', path: '/admin/laporan-biaya' },
];

const STAT_CARDS = [
  {
    key: 'total_pengajuan',
    label: 'Total Pengajuan',
    description: 'Pengajuan perbaikan masuk',
    icon: <SearchIcon />,
    color: '#48D8F4',
    glow: 'rgba(25,190,255,0.12)',
  },
  {
    key: 'perbaikan_selesai',
    label: 'Perbaikan Selesai',
    description: 'Kendaraan selesai diperbaiki',
    icon: <CheckCircleIcon />,
    color: '#55E6B0',
    glow: 'rgba(31,214,155,0.12)',
  },
  {
    key: 'pending_kerusakan',
    label: 'Pending Review',
    description: 'Menunggu persetujuan',
    icon: <WarningAmberIcon />,
    color: '#FFB85C',
    glow: 'rgba(255,166,43,0.13)',
  },
  {
    key: 'total_bill',
    label: 'Total Biaya',
    description: 'Rupiah biaya tercatat',
    icon: <ReceiptLongIcon />,
    color: '#FF858C',
    glow: 'rgba(255,87,105,0.11)',
    format: (value) => new Intl.NumberFormat('en', {
      notation: 'compact',
      maximumFractionDigits: 0,
    }).format(Number(value) || 0),
  },
];

const QUICK_ACTIONS = [
  {
    label: 'Review Pengajuan',
    description: 'Tinjau laporan kerusakan terbaru',
    path: '/admin/pengajuan-perbaikan',
    icon: <BuildIcon />,
    primary: true,
  },
  {
    label: 'Tambah Kendaraan',
    description: 'Kelola data armada',
    path: '/admin/kendaraan',
    icon: <DirectionsCarIcon />,
  },
  {
    label: 'Generate Key',
    description: 'Buat akses untuk anggota baru',
    path: '/admin/generate-key',
    icon: <KeyIcon />,
  },
];

const panelSx = {
  border: '1px solid rgba(255,110,137,0.13)',
  borderRadius: '18px',
  background: 'linear-gradient(145deg, rgba(17,19,37,0.96), rgba(15,13,28,0.96))',
  color: '#F6F1F7',
};

function DashboardHeader({ user, onLogout }) {
  const navigate = useNavigate();

  return (
    <Box component="header" sx={{ maxWidth: 1180, mx: 'auto', pt: { xs: 1.5, md: 2 }, px: { xs: 1.5, sm: 2 } }}>
      <Box sx={{
        minHeight: 54,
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
          {DASHBOARD_NAV.map((item, index) => (
            <Button
              key={item.path}
              onClick={() => navigate(item.path)}
              aria-current={index === 0 ? 'page' : undefined}
              sx={{
                flexShrink: 0,
                minWidth: 0,
                px: { xs: 1.15, sm: 1.5 },
                py: 0.75,
                borderRadius: '999px',
                color: index === 0 ? '#FFFFFF' : '#C9C0D0',
                background: index === 0 ? 'linear-gradient(100deg,#A6204A,#6D1636)' : 'transparent',
                fontSize: '0.88rem',
                fontWeight: index === 0 ? 750 : 550,
                '&:hover': { background: index === 0 ? '#8D1C40' : 'rgba(255,255,255,0.06)' },
              }}
            >
              {item.label}
            </Button>
          ))}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, ml: { xs: 'auto', md: 0 }, flexShrink: 0 }}>
          <Avatar sx={{
            width: 30,
            height: 30,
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
            <IconButton onClick={onLogout} aria-label="Logout" size="small" sx={{ color: '#C8BED0' }}>
              <LogoutIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );
}

function StatCard({ stat, value, loading }) {
  return (
    <Card sx={{
      ...panelSx,
      minHeight: 214,
      overflow: 'hidden',
      background: `radial-gradient(ellipse at 100% 0%, ${stat.glow}, transparent 56%), linear-gradient(145deg, rgba(17,19,37,0.98), rgba(15,13,28,0.96))`,
    }}>
      <Box sx={{ p: 2.25, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{
            width: 42,
            height: 42,
            borderRadius: '12px',
            display: 'grid',
            placeItems: 'center',
            color: stat.color,
            background: stat.glow,
          }}>
            {stat.icon}
          </Box>
          <Box sx={{ px: 0.9, py: 0.35, borderRadius: '999px', color: '#36DEA4', background: 'rgba(19,196,129,0.12)', fontSize: '0.78rem', fontWeight: 700 }}>
            ↗ Live
          </Box>
        </Box>
        {loading ? (
          <Skeleton width="45%" height={42} sx={{ bgcolor: 'rgba(255,255,255,0.08)' }} />
        ) : (
          <Typography sx={{
            color: stat.color,
            fontSize: { xs: '2.15rem', md: '2.55rem' },
            fontWeight: 900,
            lineHeight: 1.05,
            letterSpacing: '-0.04em',
            textShadow: `0 0 23px ${stat.glow}`,
          }}>
            {stat.format ? stat.format(value) : Number(value) || 0}
          </Typography>
        )}
        <Typography sx={{ mt: 'auto', pt: 1.1, color: '#F7F3F8', fontSize: '0.94rem', fontWeight: 750 }}>
          {stat.label}
        </Typography>
        <Typography sx={{ mt: 0.4, color: '#9B96A6', fontSize: '0.88rem' }}>
          {stat.description}
        </Typography>
      </Box>
    </Card>
  );
}

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const { data } = await dashboardService.getOverview();
      setStats(data.stats);
      setActivities(data.activities);
    } catch {
      setError('Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  };

  const fetchData = () => {
    setLoading(true);
    setError('');
    void loadData();
  };

  useEffect(() => { void loadData(); }, []);

  const handleLogout = () => {
    logout();
    toast.info('Logout berhasil');
    navigate('/admin/login');
  };

  return (
    <AppLayout hideNavigation>
      <Box component="main" sx={{
        minHeight: '100vh',
        overflow: 'hidden',
        background: 'radial-gradient(ellipse at 100% 0%, rgba(119,17,48,0.32), transparent 34%), radial-gradient(ellipse at 0% 100%, rgba(64,22,93,0.17), transparent 38%), #0B0612',
      }}>
        <DashboardHeader user={user} onLogout={handleLogout} />
        <Box sx={{ maxWidth: 1180, mx: 'auto', px: { xs: 1.5, sm: 2 }, pt: 1.5, pb: 4 }}>
          <Box sx={{
            ...panelSx,
            minHeight: 250,
            px: { xs: 2.25, sm: 3.5 },
            py: { xs: 2.5, sm: 3.25 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
            background: 'radial-gradient(ellipse at 90% 30%, rgba(213,48,85,0.16), transparent 44%), linear-gradient(120deg, rgba(34,22,43,0.98), rgba(19,22,39,0.98))',
          }}>
            <Box sx={{ minWidth: 0, flex: '1 1 420px' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Box sx={{ px: 1.05, py: 0.45, border: '1px solid rgba(34,220,145,0.2)', borderRadius: '999px', color: '#E6FFF4', fontSize: '0.78rem', background: 'rgba(15,189,118,0.1)' }}>
                  <Box component="span" sx={{ color: '#20D890', mr: 0.55 }}>●</Box>
                  New
                </Box>
                <Typography sx={{ color: '#FF687B', fontSize: '0.9rem', fontWeight: 650 }}>
                  Dashboard Update&nbsp; ›
                </Typography>
              </Box>
              <Typography component="h1" sx={{
                color: '#FFF7FA',
                fontSize: { xs: '2.7rem', sm: '3.4rem', md: '3.85rem' },
                lineHeight: 1.08,
                fontWeight: 900,
                letterSpacing: '-0.055em',
              }}>
                Dashboard <Box component="span" sx={{ color: '#FF7C87' }}>Admin</Box>
              </Typography>
              <Typography sx={{ mt: 1.5, color: '#AAA3B3', fontSize: { xs: '1rem', sm: '1.1rem' } }}>
                Kelola semua aktivitas dan pengajuan perbaikan dengan mudah dan efisien.
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.25, mt: 2.25, flexWrap: 'wrap' }}>
                <Typography sx={{ color: '#AAA3B3', fontSize: '0.84rem' }}>
                  <Box component="span" sx={{ color: '#15D18D', mr: 0.65 }}>●</Box>
                  System Active
                </Typography>
                <Box sx={{ width: '1px', height: 14, bgcolor: 'rgba(255,255,255,0.15)' }} />
                <Typography sx={{ color: '#FF7282', fontSize: '0.84rem' }}>
                  <BoltIcon sx={{ fontSize: 15, verticalAlign: 'middle', mr: 0.45 }} />
                  Real-time Updates
                </Typography>
              </Box>
            </Box>
            <Button
              onClick={() => navigate('/admin/pengajuan-perbaikan')}
              startIcon={<SearchIcon />}
              endIcon={<ArrowForwardIcon />}
              sx={{
                flexShrink: 0,
                minHeight: 48,
                px: 2.1,
                color: '#FFF',
                fontSize: '0.9rem',
                fontWeight: 750,
                borderRadius: '13px',
                background: 'linear-gradient(100deg,#F14654,#FF4D51)',
                boxShadow: '0 10px 24px rgba(245,55,76,0.2)',
                '&:hover': { background: 'linear-gradient(100deg,#D9394B,#E84149)' },
              }}
            >
              Lihat Pengajuan Perbaikan
            </Button>
          </Box>

          <Box component="section" aria-label="Statistik dashboard" sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
            gap: 1.75,
            mt: 5,
          }}>
            {STAT_CARDS.map((stat) => (
              <StatCard
                key={stat.key}
                stat={stat}
                value={stats?.[stat.key]}
                loading={loading}
              />
            ))}
          </Box>

          {error && (
            <Box role="alert" sx={{
              mt: 2,
              px: 2,
              py: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              border: '1px solid rgba(255,117,146,0.2)',
              borderRadius: '12px',
              background: 'rgba(255,80,105,0.06)',
            }}>
              <Typography sx={{ color: '#FF9AA5', fontSize: '0.8rem' }}>{error}</Typography>
              <Button onClick={fetchData} size="small" sx={{ color: '#FF9AA5' }}>Coba lagi</Button>
            </Box>
          )}

          <Box sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 2fr) minmax(280px, 1fr)' },
            gap: 2,
            mt: 5,
          }}>
            <Card component="section" aria-label="Aktivitas terbaru" sx={{ ...panelSx, p: { xs: 2, sm: 2.5 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5, gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                  <Box sx={{ width: 34, height: 34, display: 'grid', placeItems: 'center', border: '1px solid rgba(255,105,126,0.24)', borderRadius: '11px', color: '#FF858D' }}>
                    <AssessmentOutlinedIcon sx={{ fontSize: 18 }} />
                  </Box>
                  <Box>
                    <Typography sx={{ color: '#F8F3FA', fontSize: '1.2rem', fontWeight: 800 }}>Aktivitas Terkini</Typography>
                    <Typography sx={{ color: '#9A94A3', fontSize: '0.82rem' }}>Update terbaru dari sistem</Typography>
                  </Box>
                </Box>
                <Box sx={{ px: 1.05, py: 0.5, borderRadius: '999px', color: '#43E6AA', bgcolor: 'rgba(25,195,132,0.1)', fontSize: '0.78rem', fontWeight: 700 }}>
                  ●&nbsp; Live
                </Box>
              </Box>

              {loading ? (
                <Box sx={{ display: 'grid', gap: 1 }}>
                  {[0, 1, 2].map((item) => (
                    <Skeleton key={item} height={56} sx={{ transform: 'none', bgcolor: 'rgba(255,255,255,0.045)', borderRadius: '13px' }} />
                  ))}
                </Box>
              ) : activities.length ? (
                <Box component="ul" sx={{ display: 'grid', gap: 1, p: 0, m: 0, listStyle: 'none' }}>
                  {activities.map((activity) => (
                    <Box component="li" key={activity.id} sx={{
                      minHeight: 58,
                      px: 1.35,
                      py: 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.25,
                      border: '1px solid rgba(255,255,255,0.045)',
                      borderRadius: '13px',
                      background: 'rgba(255,255,255,0.025)',
                    }}>
                      <Box sx={{ width: 10, height: 10, flexShrink: 0, borderRadius: '50%', bgcolor: activity.type === 'kerusakan' ? '#358EFF' : '#24D49A', boxShadow: '0 0 14px currentColor' }} />
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography sx={{ color: '#F4EFF6', fontSize: '0.92rem', fontWeight: 650, lineHeight: 1.5 }}>
                          {activity.message}
                        </Typography>
                        <Typography sx={{ mt: 0.25, color: '#8F8999', fontSize: '0.8rem' }}>
                          {activity.time}
                        </Typography>
                      </Box>
                      <ArrowForwardIcon sx={{ color: '#827A8B', fontSize: 16 }} />
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box role="status" sx={{ py: 4, textAlign: 'center', color: '#9A94A3', fontSize: '0.88rem' }}>
                  Belum ada aktivitas terbaru.
                </Box>
              )}
            </Card>

            <Card component="section" aria-label="Aksi cepat" sx={{ ...panelSx, p: { xs: 2, sm: 2.5 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 2.5 }}>
                <Box sx={{ width: 34, height: 34, display: 'grid', placeItems: 'center', border: '1px solid rgba(255,105,126,0.24)', borderRadius: '11px', color: '#FF858D' }}>
                  <BoltIcon sx={{ fontSize: 18 }} />
                </Box>
                <Box>
                  <Typography sx={{ color: '#F8F3FA', fontSize: '1.2rem', fontWeight: 800 }}>Quick Actions</Typography>
                  <Typography sx={{ color: '#9A94A3', fontSize: '0.82rem' }}>Akses cepat ke fitur utama</Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'grid', gap: 1 }}>
                {QUICK_ACTIONS.map((action) => (
                  <CardActionArea
                    key={action.path}
                    onClick={() => navigate(action.path)}
                    sx={{
                      px: 1.3,
                      py: 1.15,
                      display: 'flex',
                      justifyContent: 'flex-start',
                      gap: 1.1,
                      borderRadius: '13px',
                      background: action.primary ? 'linear-gradient(100deg,#F14654,#FF4D51)' : 'rgba(255,255,255,0.035)',
                      border: action.primary ? '1px solid transparent' : '1px solid rgba(255,255,255,0.06)',
                      '&:hover': { background: action.primary ? 'linear-gradient(100deg,#D9394B,#E84149)' : 'rgba(255,255,255,0.07)' },
                    }}
                  >
                    <Box sx={{ width: 34, height: 34, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: '10px', color: '#FFF', background: action.primary ? 'rgba(255,255,255,0.18)' : 'rgba(255,117,146,0.12)' }}>
                      {action.icon}
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
                      <Typography sx={{ color: '#FFF', fontSize: '0.92rem', fontWeight: 750 }}>{action.label}</Typography>
                      <Typography sx={{ mt: 0.2, color: action.primary ? 'rgba(255,255,255,0.78)' : '#9A94A3', fontSize: '0.8rem' }}>
                        {action.description}
                      </Typography>
                    </Box>
                    <ArrowForwardIcon sx={{ color: '#FFF', fontSize: 16 }} />
                  </CardActionArea>
                ))}
              </Box>
            </Card>
          </Box>
        </Box>
      </Box>
    </AppLayout>
  );
}

// [Commit 11/15] Konfigurasi animasi transisi kartu statistik admin
export const STAT_CARD_ANIMATION = 'fadeInUp 0.4s ease both';

// [Commit 12/15] Helper pemformat nilai angka statistik dengan fallback nol
export const formatStatValue = (val) => (val != null ? val : 0);

// [Commit 13/15] Skema palet warna bar chart statistik perbaikan armada
export const CHART_PALETTE = { perbaikanBar: '#AA2B1D', gridColor: 'rgba(255,255,255,0.06)' };

// [Commit 14/15] Helper ikon dan format badge untuk riwayat aktivitas terbaru
export const getActivityBadgeColor = (type) => type === 'kerusakan' ? 'error' : 'info';

// [Commit 15/15] Konstanta judul dan deskripsi header halaman admin dashboard
export const DASHBOARD_TITLE = 'Dashboard Utama';
export const DASHBOARD_SUBTITLE = 'Ringkasan operasional armada dan log aktivitas kendaraan';
