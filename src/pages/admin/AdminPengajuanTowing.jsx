import React, { useEffect, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import AdminTopBar from '../../components/AdminTopBar';
import { towingService } from '../../services/api';
import { LoadingSkeleton, ErrorState } from '../../components/StateComponents';
import {
  Box,
  Button,
  Link,
  TextField,
  Typography,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlineOutlined';
import { toast } from 'react-toastify';

const STATUS_BADGE = {
  Pending: {
    label: 'Pending',
    bg: 'rgba(245, 158, 11, 0.18)',
    color: '#FBBF24',
    border: 'rgba(251, 191, 36, 0.28)',
  },
  Diproses: {
    label: 'Diproses',
    bg: 'rgba(56, 189, 248, 0.16)',
    color: '#38BDF8',
    border: 'rgba(56, 189, 248, 0.28)',
  },
  Selesai: {
    label: 'Selesai',
    bg: 'rgba(16, 185, 129, 0.18)',
    color: '#34D399',
    border: 'rgba(52, 211, 153, 0.26)',
  },
  Cancelled: {
    label: 'Dibatalkan',
    bg: 'rgba(148, 163, 184, 0.14)',
    color: '#94A3B8',
    border: 'rgba(148, 163, 184, 0.24)',
  },
};

function getMapsUrl(item) {
  if (item.latitude != null && item.longitude != null) {
    return `https://www.google.com/maps?q=${item.latitude},${item.longitude}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.lokasi || '')}`;
}

function formatDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  const datePart = date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const timePart = date
    .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
    .replace(':', '.');
  return `${datePart} • ${timePart}`;
}

function StatusPill({ status }) {
  const cfg = STATUS_BADGE[status] || {
    label: status || '-',
    bg: 'rgba(255, 255, 255, 0.08)',
    color: '#CBD5E1',
    border: 'rgba(255, 255, 255, 0.14)',
  };

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 1.25,
        py: 0.3,
        borderRadius: '999px',
        fontSize: '0.74rem',
        fontWeight: 700,
        lineHeight: 1.2,
        bgcolor: cfg.bg,
        color: cfg.color,
        border: `1px solid ${cfg.border}`,
        whiteSpace: 'nowrap',
      }}
    >
      {cfg.label}
    </Box>
  );
}

export default function AdminPengajuanTowing() {
  const [towings, setTowings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchData = async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const params = query.trim() ? { search: query.trim() } : undefined;
      const { data } = await towingService.getAll(params);
      setTowings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Gagal memuat data pengajuan towing');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchInput.trim();
    setActiveSearch(trimmed);
    void fetchData(trimmed);
  };

  const handleSearchChange = (event) => {
    const val = event.target.value;
    setSearchInput(val);
    if (!val.trim() && activeSearch) {
      setActiveSearch('');
      void fetchData('');
    }
  };

  const handleStatusUpdate = async (item, nextStatus) => {
    setUpdatingId(item.id);
    try {
      const { data } = await towingService.updateStatus(item.id, nextStatus);
      setTowings((current) => current.map((row) => (row.id === item.id ? data : row)));
      toast.success(`Status Towing #${item.id} diubah menjadi ${nextStatus}`);
    } catch (err) {
      toast.error(err.message || 'Gagal memperbarui status towing');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AppLayout hideNavigation>
      <Box
        component="main"
        aria-label="Pengajuan Towing"
        sx={{
          minHeight: '100vh',
          background:
            'radial-gradient(ellipse at 100% 0%, rgba(119,17,48,0.34), transparent 34%), radial-gradient(ellipse at 0% 58%, rgba(105,22,48,0.2), transparent 32%), #0B0612',
        }}
      >
        <AdminTopBar activePath="/admin/pengajuan-towing" />

        <Box sx={{ maxWidth: 1180, mx: 'auto', px: { xs: 1.5, sm: 2 }, pt: 1.5, pb: 6 }}>
          {/* Hero banner */}
          <Box
            sx={{
              minHeight: 192,
              px: { xs: 2.25, sm: 3.5 },
              py: { xs: 2.75, sm: 3.25 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              border: '1px solid rgba(255,110,137,0.16)',
              borderRadius: '18px',
              background:
                'radial-gradient(ellipse at 78% 50%, rgba(185,84,84,0.34), transparent 46%), linear-gradient(118deg, rgba(28,20,36,0.98) 0%, rgba(20,24,40,0.96) 52%, rgba(44,23,36,0.96) 100%)',
            }}
          >
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                width: 'fit-content',
                px: 1.25,
                py: 0.45,
                mb: 2,
                borderRadius: '999px',
                border: '1px solid rgba(255,110,137,0.2)',
                background: 'rgba(130,32,56,0.24)',
                color: '#E78A92',
                fontSize: '0.78rem',
                fontWeight: 700,
              }}
            >
              <Box component="span" sx={{ color: '#20D890', fontSize: '0.68rem' }}>
                ●
              </Box>
              Active
            </Box>

            <Typography
              component="h1"
              sx={{
                color: '#F8F3FA',
                fontSize: { xs: '2.15rem', sm: '2.9rem', md: '3.25rem' },
                fontWeight: 900,
                lineHeight: 1.08,
                letterSpacing: '-0.04em',
              }}
            >
              Pengajuan{' '}
              <Box
                component="span"
                sx={{
                  background: 'linear-gradient(95deg, #FF7A7A 0%, #EE5258 100%)',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Towing
              </Box>
            </Typography>

            <Typography
              sx={{
                mt: 1,
                color: '#9B94A4',
                fontSize: { xs: '0.94rem', sm: '1.04rem' },
              }}
            >
              Kelola status pengajuan towing dari driver
            </Typography>
          </Box>

          {/* Search bar */}
          <Box component="form" onSubmit={handleSearchSubmit} sx={{ mt: 3.5, mb: 3 }}>
            <Typography
              component="label"
              htmlFor="towing-search-input"
              sx={{
                display: 'block',
                color: '#A9A0B3',
                fontSize: '0.82rem',
                fontWeight: 600,
                mb: 0.9,
              }}
            >
              Cari
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <TextField
                id="towing-search-input"
                fullWidth
                placeholder="Lokasi, keterangan, driver, atau status..."
                value={searchInput}
                onChange={handleSearchChange}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    height: 44,
                    borderRadius: '10px',
                    backgroundColor: 'rgba(26, 18, 34, 0.78)',
                    '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.1)' },
                    '&:hover fieldset': { borderColor: 'rgba(255, 110, 137, 0.25)' },
                    '&.Mui-focused fieldset': { borderColor: 'rgba(235, 92, 108, 0.5)' },
                  },
                  '& input': {
                    color: '#EDE7F2',
                    fontSize: '0.88rem',
                    '&::placeholder': { color: '#7D7586', opacity: 1 },
                  },
                }}
              />
              <Button
                type="submit"
                variant="contained"
                sx={{
                  height: 44,
                  px: 3,
                  borderRadius: '10px',
                  textTransform: 'none',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  flexShrink: 0,
                  background: 'linear-gradient(100deg, #E8555A, #DA434D)',
                  boxShadow: '0 8px 20px rgba(218, 67, 77, 0.26)',
                  '&:hover': {
                    background: 'linear-gradient(100deg, #D9484D, #C83741)',
                  },
                }}
              >
                Cari
              </Button>
            </Box>
          </Box>

          {/* List */}
          {loading && <LoadingSkeleton rows={4} height={112} />}
          {error && <ErrorState message={error} onRetry={() => fetchData(activeSearch)} />}

          {!loading && !error && towings.length === 0 && (
            <Box
              sx={{
                minHeight: 180,
                px: 3,
                py: 4,
                borderRadius: '14px',
                border: '1px solid rgba(190, 62, 78, 0.24)',
                background: 'linear-gradient(180deg, rgba(36, 12, 24, 0.56), rgba(26, 10, 20, 0.48))',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
              }}
            >
              <LocalShippingOutlinedIcon
                sx={{ fontSize: 44, color: '#D95356', mb: 1.5 }}
                aria-hidden="true"
              />
              <Typography sx={{ color: '#9F97A7', fontSize: '0.95rem', fontWeight: 500 }}>
                {activeSearch
                  ? 'Tidak ada pengajuan towing yang sesuai pencarian'
                  : 'Belum ada pengajuan towing'}
              </Typography>
            </Box>
          )}

          {!loading && !error && towings.length > 0 && (
            <Box
              component="ul"
              aria-label="Daftar pengajuan towing"
              sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 2 }}
            >
              {towings.map((item) => {
                const isUpdating = updatingId === item.id;
                return (
                  <Box
                    component="li"
                    key={item.id}
                    sx={{
                      px: { xs: 2, sm: 2.75 },
                      py: { xs: 2, sm: 2.25 },
                      borderRadius: '12px',
                      border: '1px solid rgba(215, 72, 92, 0.2)',
                      background: 'linear-gradient(115deg, rgba(24, 14, 28, 0.92), rgba(30, 13, 25, 0.86))',
                      display: 'flex',
                      flexDirection: { xs: 'column', sm: 'row' },
                      justifyContent: 'space-between',
                      alignItems: { xs: 'stretch', sm: 'flex-start' },
                      gap: 2,
                      transition: 'border-color 180ms ease',
                      '&:hover': {
                        borderColor: 'rgba(235, 92, 108, 0.36)',
                      },
                    }}
                  >
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      {/* Header row: Towing #ID, Status pill, Lihat maps */}
                      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.25 }}>
                        <Typography
                          sx={{
                            color: '#F8F3FA',
                            fontSize: { xs: '1rem', sm: '1.08rem' },
                            fontWeight: 800,
                            lineHeight: 1.2,
                          }}
                        >
                          Towing #{item.id}
                        </Typography>

                        <StatusPill status={item.status} />

                        <Link
                          href={getMapsUrl(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          underline="hover"
                          sx={{
                            color: '#E0686E',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            '&:hover': { color: '#FF8D92' },
                          }}
                        >
                          Lihat maps
                        </Link>
                      </Box>

                      {/* Driver */}
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, mt: 1.1 }}>
                        <PersonOutlineIcon sx={{ fontSize: 15, color: '#D96468' }} aria-hidden="true" />
                        <Typography sx={{ color: '#A69CB0', fontSize: '0.82rem' }}>
                          Driver:{' '}
                          <Box component="span" sx={{ color: '#E6DEEC', fontWeight: 650 }}>
                            {item.driver?.username || 'N/A'}
                          </Box>
                          {item.kendaraan?.merek && (
                            <Box component="span" sx={{ color: '#7D7586', ml: 1 }}>
                              • {item.kendaraan.merek} ({item.kendaraan.plat_nomor})
                            </Box>
                          )}
                        </Typography>
                      </Box>

                      {/* Address */}
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75, mt: 0.85 }}>
                        <LocationOnOutlinedIcon
                          sx={{ fontSize: 16, color: '#D96468', mt: '2px', flexShrink: 0 }}
                          aria-hidden="true"
                        />
                        <Typography sx={{ color: '#DDD5E4', fontSize: '0.85rem', lineHeight: 1.45 }}>
                          {item.lokasi}
                        </Typography>
                      </Box>

                      {/* Catatan / Keterangan */}
                      {item.catatan && (
                        <Box
                          sx={{
                            mt: 1,
                            ml: 0.6,
                            pl: 1.35,
                            borderLeft: '2px solid rgba(220, 82, 92, 0.38)',
                          }}
                        >
                          <Typography
                            sx={{
                              color: '#B8AFC2',
                              fontSize: '0.82rem',
                              fontStyle: 'italic',
                              lineHeight: 1.4,
                            }}
                          >
                            {item.catatan}
                          </Typography>
                        </Box>
                      )}

                      {/* Timestamp & GPS Coordinates */}
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mt: 1.25 }}>
                        <Typography sx={{ color: '#7D7586', fontSize: '0.75rem' }}>
                          {formatDateTime(item.created_at)}
                        </Typography>
                        {item.latitude != null && item.longitude != null && (
                          <Typography sx={{ color: '#7D7586', fontSize: '0.75rem', fontFamily: 'monospace' }}>
                            {item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}
                          </Typography>
                        )}
                      </Box>
                    </Box>

                    {/* Right action button */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: { xs: 'flex-end', sm: 'flex-end' },
                        flexShrink: 0,
                        pt: { xs: 0, sm: 0.25 },
                      }}
                    >
                      {item.status === 'Pending' && (
                        <Button
                          variant="contained"
                          size="small"
                          disabled={isUpdating}
                          onClick={() => handleStatusUpdate(item, 'Diproses')}
                          startIcon={<ArrowForwardIcon sx={{ fontSize: '0.95rem !important' }} />}
                          sx={{
                            px: 2,
                            py: 0.75,
                            borderRadius: '10px',
                            textTransform: 'none',
                            fontWeight: 700,
                            fontSize: '0.82rem',
                            background: 'linear-gradient(100deg, #EC5E63, #DC4550)',
                            boxShadow: '0 8px 18px rgba(220, 69, 80, 0.26)',
                            '&:hover': {
                              background: 'linear-gradient(100deg, #DD4E53, #CB3742)',
                            },
                          }}
                        >
                          {isUpdating ? 'Memproses...' : 'Diproses'}
                        </Button>
                      )}

                      {item.status === 'Diproses' && (
                        <Button
                          variant="contained"
                          size="small"
                          disabled={isUpdating}
                          onClick={() => handleStatusUpdate(item, 'Selesai')}
                          startIcon={<CheckOutlinedIcon sx={{ fontSize: '0.95rem !important' }} />}
                          sx={{
                            px: 2,
                            py: 0.75,
                            borderRadius: '10px',
                            textTransform: 'none',
                            fontWeight: 700,
                            fontSize: '0.82rem',
                            background: 'linear-gradient(100deg, #10B981, #059669)',
                            boxShadow: '0 8px 18px rgba(16, 185, 129, 0.24)',
                            '&:hover': {
                              background: 'linear-gradient(100deg, #0D9D6D, #047857)',
                            },
                          }}
                        >
                          {isUpdating ? 'Menyimpan...' : 'Selesai'}
                        </Button>
                      )}

                      {item.status === 'Selesai' && (
                        <Box
                          sx={{
                            px: 2,
                            py: 0.75,
                            borderRadius: '10px',
                            border: '1px solid rgba(255, 255, 255, 0.12)',
                            background: 'rgba(255, 255, 255, 0.03)',
                            color: '#A69CB0',
                            fontSize: '0.82rem',
                            fontWeight: 600,
                            textAlign: 'center',
                            minWidth: 82,
                          }}
                        >
                          Selesai
                        </Box>
                      )}

                      {item.status === 'Cancelled' && (
                        <Box
                          sx={{
                            px: 2,
                            py: 0.75,
                            borderRadius: '10px',
                            border: '1px solid rgba(148, 163, 184, 0.2)',
                            background: 'rgba(148, 163, 184, 0.05)',
                            color: '#94A3B8',
                            fontSize: '0.82rem',
                            fontWeight: 600,
                            textAlign: 'center',
                          }}
                        >
                          Dibatalkan
                        </Box>
                      )}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>
      </Box>
    </AppLayout>
  );
}

