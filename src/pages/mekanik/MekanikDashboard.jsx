// MekanikDashboard.jsx - Fitur Dashboard Pekerjaan & Statistik Perbaikan
// Tanggung jawab: Farras (feature/farras)
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import MekanikShell from '../../components/MekanikShell';
import { kerusakanService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { ErrorState, LoadingSkeleton } from '../../components/StateComponents';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import BuildIcon from '@mui/icons-material/Build';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EditIcon from '@mui/icons-material/Edit';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlineOutlined';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import { toast } from 'react-toastify';

const STATUS_BADGE = {
  Pending: { label: 'Pending', color: '#FBBF24', bg: 'rgba(245,158,11,0.16)', border: 'rgba(251,191,36,0.28)' },
  Perbaikan: { label: 'Perbaikan', color: '#FF8A8E', bg: 'rgba(220,69,80,0.18)', border: 'rgba(240,104,114,0.32)' },
  Normal: { label: 'Selesai', color: '#34D399', bg: 'rgba(16,185,129,0.16)', border: 'rgba(52,211,153,0.28)' },
};

const FILTER_TABS = [
  { key: 'Perbaikan', label: 'Dalam Perbaikan' },
  { key: 'Normal', label: 'Selesai' },
  { key: 'all', label: 'Semua' },
];

const MAX_AVATAR_SIZE = 512 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function readAvailability(userId) {
  try {
    return localStorage.getItem(`sagara_mekanik_full_${userId}`) === '1';
  } catch {
    return false;
  }
}

function readLocalAvatar(userId) {
  try {
    return localStorage.getItem(`sagara_mekanik_avatar_${userId}`) || null;
  } catch {
    return null;
  }
}

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
    reader.readAsDataURL(file);
  });
}

export default function MekanikDashboard() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [kerusakans, setKerusakans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [completingId, setCompletingId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('Perbaikan');

  const [isFull, setIsFull] = useState(() => readAvailability(user?.id));
  const [avatarSrc, setAvatarSrc] = useState(() => readLocalAvatar(user?.id) || user?.gambar || null);

  // Edit profile dialog
  const [profileOpen, setProfileOpen] = useState(false);
  const [draftName, setDraftName] = useState(user?.username || '');
  const [draftAvatar, setDraftAvatar] = useState(null);
  const [avatarError, setAvatarError] = useState('');

  useEffect(() => {
    let active = true;
    const loadWork = async () => {
      try {
        const res = await kerusakanService.getAll({ mekanik_id: user.id });
        if (active) setKerusakans(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat pekerjaan mekanik');
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadWork();
    return () => { active = false; };
  }, [user.id, refreshKey]);

  const retryFetch = () => {
    setError('');
    setLoading(true);
    setRefreshKey((current) => current + 1);
  };

  const stats = useMemo(() => computeStats(kerusakans), [kerusakans]);

  const visibleItems = useMemo(() => {
    if (filterStatus === 'all') return kerusakans;
    return kerusakans.filter((item) => item.status === filterStatus);
  }, [kerusakans, filterStatus]);

  const handleToggleFull = () => {
    const next = !isFull;
    setIsFull(next);
    try {
      localStorage.setItem(`sagara_mekanik_full_${user.id}`, next ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
    toast.info(next ? 'Status diubah menjadi Penuh (Full)' : 'Status diubah menjadi Tersedia');
  };

  const openEditProfile = () => {
    setDraftName(user?.username || '');
    setDraftAvatar(avatarSrc);
    setAvatarError('');
    setProfileOpen(true);
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setAvatarError('Gunakan format JPEG, PNG, atau WebP');
      return;
    }
    if (file.size > MAX_AVATAR_SIZE) {
      setAvatarError('Ukuran foto maksimal 512 KB');
      return;
    }
    try {
      const dataUrl = await readImageAsDataUrl(file);
      setDraftAvatar(dataUrl);
      setAvatarError('');
    } catch (err) {
      setAvatarError(err.message || 'Gagal memuat gambar');
    }
  };

  const handleSaveProfile = () => {
    const cleanName = draftName.trim();
    if (cleanName.length < 3) {
      toast.error('Nama tampilan minimal 3 karakter');
      return;
    }
    setAvatarSrc(draftAvatar);
    try {
      if (draftAvatar) {
        localStorage.setItem(`sagara_mekanik_avatar_${user.id}`, draftAvatar);
      } else {
        localStorage.removeItem(`sagara_mekanik_avatar_${user.id}`);
      }
    } catch {
      // Ignore quota errors
    }
    setUser((prev) => (prev ? { ...prev, username: cleanName, gambar: draftAvatar } : prev));
    setProfileOpen(false);
    toast.success('Profil diperbarui');
  };

  const handleMarkDone = async (id) => {
    setCompletingId(id);
    try {
      const { data } = await kerusakanService.complete(id, user.id);
      setKerusakans((current) => current.map((item) => (item.id === id ? data : item)));
      toast.success('Pekerjaan ditandai selesai');
    } catch (err) {
      toast.error(err.message || 'Gagal menyelesaikan pekerjaan');
    } finally {
      setCompletingId(null);
    }
  };

  return (
    <AppLayout hideNavigation>
      <MekanikShell activePath="/mekanik/dashboard">
        {/* Centered Profile Card mirroring reference layout */}
        <Box
          sx={{
            maxWidth: 460,
            mx: 'auto',
            p: { xs: 2.5, sm: 3 },
            borderRadius: '20px',
            border: '1px solid rgba(255,110,137,0.18)',
            background:
              'radial-gradient(ellipse at 85% 15%, rgba(190,62,78,0.22), transparent 55%), linear-gradient(145deg, rgba(28,16,33,0.96), rgba(19,17,33,0.95))',
            boxShadow: '0 20px 48px rgba(0,0,0,0.28)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2.5 }}>
            <Avatar
              src={avatarSrc || undefined}
              alt={user?.username || 'Mekanik'}
              sx={{
                width: 68,
                height: 68,
                border: '2px solid rgba(255,110,137,0.34)',
                bgcolor: '#34243D',
                color: '#F8F3FA',
                fontSize: '1.5rem',
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              {user?.username?.[0]?.toUpperCase() || 'M'}
            </Avatar>

            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                <Typography
                  component="h1"
                  noWrap
                  sx={{
                    color: '#F8F3FA',
                    fontSize: '1.3rem',
                    fontWeight: 850,
                    letterSpacing: '-0.02em',
                    lineHeight: 1.2,
                  }}
                >
                  {user?.username || 'Mekanik'}
                </Typography>

                <Box
                  component="span"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.55,
                    px: 1.05,
                    py: 0.25,
                    borderRadius: '999px',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    bgcolor: isFull ? 'rgba(245,158,11,0.16)' : 'rgba(16,185,129,0.16)',
                    border: isFull ? '1px solid rgba(251,191,36,0.3)' : '1px solid rgba(52,211,153,0.28)',
                    color: isFull ? '#FBBF24' : '#34D399',
                  }}
                >
                  <Box
                    component="span"
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      bgcolor: isFull ? '#FBBF24' : '#34D399',
                    }}
                  />
                  {isFull ? 'Full' : 'Tersedia'}
                </Box>
              </Box>

              <Typography sx={{ color: '#A99FB4', fontSize: '0.82rem', mt: 0.35 }}>
                Mekanik · {stats.inProgress} aktif · {stats.done} selesai
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'grid', gap: 1.25 }}>
            <Button
              fullWidth
              onClick={openEditProfile}
              startIcon={<EditIcon sx={{ fontSize: '1rem !important' }} />}
              sx={{
                minHeight: 44,
                borderRadius: '999px',
                textTransform: 'none',
                fontWeight: 700,
                fontSize: '0.88rem',
                color: '#F3ECF6',
                bgcolor: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.14)',
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.13)',
                },
              }}
            >
              Edit Profile
            </Button>

            <Button
              fullWidth
              onClick={handleToggleFull}
              sx={{
                minHeight: 46,
                borderRadius: '999px',
                textTransform: 'none',
                fontWeight: 800,
                fontSize: '0.9rem',
                color: '#FFFFFF',
                background: isFull
                  ? 'linear-gradient(100deg, #10B981, #059669)'
                  : 'linear-gradient(100deg, #EC5E63, #C93346)',
                boxShadow: isFull
                  ? '0 10px 22px rgba(16,185,129,0.28)'
                  : '0 10px 22px rgba(209,57,72,0.3)',
                '&:hover': {
                  background: isFull
                    ? 'linear-gradient(100deg, #0D9D6D, #047857)'
                    : 'linear-gradient(100deg, #DD4E53, #B8293C)',
                },
              }}
            >
              {isFull ? 'Tandai Tersedia' : 'Mark As Full'}
            </Button>
          </Box>
        </Box>

        {/* List Kendaraan section */}
        <Box component="section" aria-label="List Kendaraan" sx={{ maxWidth: 820, mx: 'auto', mt: 5 }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              gap: 1.5,
              mb: 2.25,
            }}
          >
            <Typography
              component="h2"
              sx={{
                color: '#F8F3FA',
                fontSize: { xs: '1.25rem', sm: '1.4rem' },
                fontWeight: 800,
                letterSpacing: '-0.02em',
              }}
            >
              List Kendaraan
            </Typography>

            <Box
              role="tablist"
              aria-label="Filter status kendaraan"
              sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}
            >
              {FILTER_TABS.map((tab) => {
                const active = filterStatus === tab.key;
                return (
                  <Button
                    key={tab.key}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilterStatus(tab.key)}
                    sx={{
                      minHeight: 34,
                      minWidth: 0,
                      px: 1.5,
                      py: 0.35,
                      borderRadius: '999px',
                      textTransform: 'none',
                      fontSize: '0.78rem',
                      fontWeight: active ? 750 : 550,
                      color: active ? '#FFFFFF' : '#A99FB4',
                      background: active
                        ? 'linear-gradient(100deg, #7A1533, #520E24)'
                        : 'rgba(255,255,255,0.03)',
                      border: active
                        ? '1px solid rgba(255,110,137,0.34)'
                        : '1px solid rgba(255,255,255,0.08)',
                      '&:hover': {
                        bgcolor: active ? undefined : 'rgba(255,255,255,0.08)',
                        color: '#FFFFFF',
                      },
                    }}
                  >
                    {tab.label}
                  </Button>
                );
              })}
            </Box>
          </Box>

          {loading && <LoadingSkeleton rows={3} height={108} />}
          {error && <ErrorState message={error} onRetry={retryFetch} />}

          {!loading && !error && visibleItems.length === 0 && (
            <Box
              sx={{
                py: 6,
                px: 3,
                borderRadius: '14px',
                border: '1px solid rgba(215,72,92,0.18)',
                background: 'rgba(26,14,28,0.52)',
                textAlign: 'center',
              }}
            >
              <Typography sx={{ color: '#A99FB4', fontSize: '0.94rem', fontWeight: 500 }}>
                {filterStatus === 'Perbaikan'
                  ? 'Tidak ada kendaraan yang sedang dalam perbaikan.'
                  : filterStatus === 'Normal'
                    ? 'Belum ada kendaraan yang selesai diperbaiki.'
                    : 'Belum ada penugasan kendaraan.'}
              </Typography>
            </Box>
          )}

          {!loading && !error && visibleItems.length > 0 && (
            <Box
              component="ul"
              aria-label="Daftar pekerjaan perbaikan"
              sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 2 }}
            >
              {visibleItems.map((k) => {
                const badge = STATUS_BADGE[k.status] || {
                  label: k.status,
                  color: '#CBD5E1',
                  bg: 'rgba(255,255,255,0.08)',
                  border: 'rgba(255,255,255,0.14)',
                };
                return (
                  <Box
                    component="li"
                    key={k.id}
                    sx={{
                      p: { xs: 2, sm: 2.5 },
                      borderRadius: '14px',
                      border: '1px solid rgba(215,72,92,0.2)',
                      background: 'linear-gradient(120deg, rgba(24,14,28,0.92), rgba(30,13,25,0.86))',
                      transition: 'border-color 160ms ease',
                      '&:hover': { borderColor: 'rgba(235,92,108,0.38)' },
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1.5, mb: 1.5 }}>
                      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '10px',
                            bgcolor: 'rgba(220,69,80,0.14)',
                            color: '#FF8A8E',
                            display: 'grid',
                            placeItems: 'center',
                            flexShrink: 0,
                          }}
                          aria-hidden="true"
                        >
                          <BuildIcon fontSize="small" />
                        </Box>
                        <Box>
                          <Typography sx={{ color: '#F8F3FA', fontSize: '1.02rem', fontWeight: 750 }}>
                            {k.kendaraan?.merek || '-'}
                          </Typography>
                          <Typography sx={{ color: '#9D95A6', fontFamily: 'monospace', fontSize: '0.8rem', fontWeight: 600 }}>
                            {k.kendaraan?.plat_nomor || '-'}
                          </Typography>
                        </Box>
                      </Box>

                      <Box
                        component="span"
                        sx={{
                          px: 1.35,
                          py: 0.35,
                          borderRadius: '999px',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          color: badge.color,
                          bgcolor: badge.bg,
                          border: `1px solid ${badge.border}`,
                        }}
                      >
                        {badge.label}
                      </Box>
                    </Box>

                    <Typography sx={{ color: '#C6BDCE', fontSize: '0.88rem', lineHeight: 1.55, mb: 1.5 }}>
                      {k.catatan}
                    </Typography>

                    {k.kendala?.length > 0 && (
                      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 1.75 }}>
                        {k.kendala.map((kd, i) => (
                          <Chip
                            key={`${k.id}-kd-${i}`}
                            label={kd.name}
                            size="small"
                            sx={{
                              bgcolor: 'rgba(220,69,80,0.12)',
                              color: '#F6A6AA',
                              border: '1px solid rgba(220,69,80,0.24)',
                              fontSize: '0.72rem',
                              fontWeight: 600,
                            }}
                          />
                        ))}
                      </Box>
                    )}

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6 }}>
                        <PersonOutlineIcon sx={{ fontSize: 15, color: '#D96468' }} aria-hidden="true" />
                        <Typography sx={{ color: '#9B93A4', fontSize: '0.8rem' }}>
                          Driver:{' '}
                          <strong style={{ color: '#E6DEEC' }}>{k.driver?.username || 'N/A'}</strong>
                          {' · '}
                          {new Date(k.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Button
                          size="small"
                          variant="outlined"
                          endIcon={<ArrowForwardIcon sx={{ fontSize: '0.95rem !important' }} />}
                          onClick={() => navigate(`/mekanik/detailkerusakan/${k.id}`)}
                          aria-label={`Lihat detail kerusakan ${k.kendaraan?.merek}`}
                          sx={{
                            borderRadius: '9px',
                            textTransform: 'none',
                            fontWeight: 650,
                            fontSize: '0.78rem',
                            borderColor: 'rgba(255,110,137,0.34)',
                            color: '#F6A6AA',
                            '&:hover': {
                              borderColor: '#FF7A7A',
                              bgcolor: 'rgba(255,110,137,0.08)',
                            },
                          }}
                        >
                          Detail
                        </Button>
                        {k.status === 'Perbaikan' && (
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<CheckCircleIcon sx={{ fontSize: '0.95rem !important' }} />}
                            onClick={() => handleMarkDone(k.id)}
                            disabled={completingId !== null}
                            aria-label={`Tandai selesai ${k.kendaraan?.merek}`}
                            sx={{
                              borderRadius: '9px',
                              textTransform: 'none',
                              fontWeight: 700,
                              fontSize: '0.78rem',
                              background: 'linear-gradient(100deg, #10B981, #059669)',
                              '&:hover': { background: 'linear-gradient(100deg, #0D9D6D, #047857)' },
                            }}
                          >
                            {completingId === k.id ? 'Menyimpan...' : 'Tandai Selesai'}
                          </Button>
                        )}
                      </Box>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>

        {/* Edit Profile Dialog */}
        <Dialog
          open={profileOpen}
          onClose={() => setProfileOpen(false)}
          maxWidth="xs"
          fullWidth
          PaperProps={{
            sx: {
              background: '#161122',
              border: '1px solid rgba(255,110,137,0.2)',
              borderRadius: '18px',
              color: '#F8F3FA',
            },
          }}
        >
          <DialogTitle sx={{ fontWeight: 800, color: '#F8F3FA' }}>
            Edit Profile
          </DialogTitle>
          <DialogContent sx={{ display: 'grid', gap: 2.25, pt: 1 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
              <Avatar
                src={draftAvatar || undefined}
                alt={draftName || 'Mekanik'}
                sx={{
                  width: 84,
                  height: 84,
                  border: '2px solid rgba(255,110,137,0.34)',
                  bgcolor: '#34243D',
                  fontSize: '2rem',
                  fontWeight: 800,
                }}
              >
                {draftName?.[0]?.toUpperCase() || 'M'}
              </Avatar>
              <Button
                component="label"
                size="small"
                startIcon={<PhotoCameraIcon fontSize="small" />}
                sx={{ textTransform: 'none', color: '#F29A9E', fontSize: '0.8rem', fontWeight: 600 }}
              >
                Ganti Foto
                <input type="file" hidden accept=".jpg,.jpeg,.png,.webp" onChange={handleAvatarChange} />
              </Button>
              {avatarError && (
                <Typography sx={{ color: '#F87171', fontSize: '0.76rem' }}>{avatarError}</Typography>
              )}
            </Box>

            <TextField
              label="Nama Tampilan"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              fullWidth
              inputProps={{ maxLength: 32 }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: '#F8F3FA',
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.14)' },
                },
                '& .MuiInputLabel-root': { color: '#A99FB4' },
              }}
            />
            <Typography sx={{ color: '#8E8699', fontSize: '0.74rem' }}>
              Perubahan foto & status ketersediaan disimpan di browser ini.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
            <Button onClick={() => setProfileOpen(false)} sx={{ color: '#9D95A6', textTransform: 'none' }}>
              Batal
            </Button>
            <Button
              variant="contained"
              onClick={handleSaveProfile}
              sx={{
                px: 2.25,
                borderRadius: '10px',
                textTransform: 'none',
                fontWeight: 700,
                background: 'linear-gradient(100deg, #EC5E63, #C93346)',
              }}
            >
              Simpan
            </Button>
          </DialogActions>
        </Dialog>
      </MekanikShell>
    </AppLayout>
  );
}

// [Commit 10/15] Helper penghitung ringkasan statistik pekerjaan mekanik (In Progress / Done)
export const computeStats = (items) => ({
  inProgress: items.filter((k) => k.status === 'Perbaikan').length,
  done: items.filter((k) => k.status === 'Normal').length,
});

// [Commit 11/15] Filter antrean pekerjaan spesifik sesuai username mekanik yang sedang aktif
export const filterMyTasks = (tasks, username) => tasks.filter((t) => t.mekanik?.username === username || t.status === 'Perbaikan');

// [Commit 12/15] Tombol aksi cepat update status pekerjaan menjadi selesai
export const ACTION_TOOLTIPS = { DONE: 'Tandai pekerjaan telah selesai', DETAIL: 'Buka rincian kerusakan' };
