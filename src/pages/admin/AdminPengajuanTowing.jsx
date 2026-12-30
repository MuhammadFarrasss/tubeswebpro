import React, { useEffect, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import AdminTopBar from '../../components/AdminTopBar';
import { towingService } from '../../services/api';
import { LoadingSkeleton, ErrorState } from '../../components/StateComponents';
import { Box, Button, TextField, Typography } from '@mui/material';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import { toast } from 'react-toastify';
import TowingCard from './pengajuan-towing/TowingCard';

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
    let active = true;

    towingService.getAll()
      .then(({ data }) => {
        if (active) setTowings(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Gagal memuat data pengajuan towing');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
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
              {towings.map((item) => (
                <TowingCard
                  key={item.id}
                  item={item}
                  isUpdating={updatingId === item.id}
                  onStatusUpdate={handleStatusUpdate}
                />
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </AppLayout>
  );
}

