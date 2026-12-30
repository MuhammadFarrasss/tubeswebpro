import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import MekanikShell from '../../components/MekanikShell';
import { billService } from '../../services/api';
import { useAuth } from '../../contexts/useAuthContext';
import { ErrorState, LoadingSkeleton } from '../../components/StateComponents';
import {
  Box,
  Button,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import SearchIcon from '@mui/icons-material/Search';
import { formatCurrencyIDR } from '../../utils/format';

export default function MekanikBill() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
      setError('');
    }
    try {
      const res = await billService.getAll({ mekanik_id: user.id });
      setBills(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Gagal memuat riwayat bill');
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    const timer = setTimeout(() => { void fetchData(); }, 0);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return bills;
    return bills.filter((bill) => (
      (bill.kendaraan?.merek || '').toLowerCase().includes(q)
      || (bill.kendaraan?.plat_nomor || '').toLowerCase().includes(q)
      || (bill.deskripsi || '').toLowerCase().includes(q)
      || String(bill.nominal).includes(q)
    ));
  }, [bills, search]);

  const totalNominal = useMemo(
    () => bills.reduce((sum, item) => sum + (Number(item.nominal) || 0), 0),
    [bills],
  );

  return (
    <AppLayout hideNavigation>
      <MekanikShell activePath="/mekanik/bill">
        <Box sx={{ maxWidth: 860, mx: 'auto' }}>
          {/* Hero banner */}
          <Box
            sx={{
              px: { xs: 2.25, sm: 3.25 },
              py: { xs: 2.5, sm: 3 },
              borderRadius: '18px',
              border: '1px solid rgba(255,110,137,0.18)',
              background:
                'radial-gradient(ellipse at 82% 45%, rgba(185,84,84,0.28), transparent 48%), linear-gradient(118deg, rgba(28,20,36,0.98), rgba(20,24,40,0.95))',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
              flexWrap: 'wrap',
              gap: 2,
            }}
          >
            <Box>
              <Typography
                component="h1"
                sx={{
                  color: '#F8F3FA',
                  fontSize: { xs: '1.75rem', sm: '2.2rem' },
                  fontWeight: 900,
                  letterSpacing: '-0.035em',
                  lineHeight: 1.1,
                }}
              >
                Riwayat{' '}
                <Box
                  component="span"
                  sx={{
                    background: 'linear-gradient(95deg, #FF7A7A 0%, #EE5258 100%)',
                    backgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  Bill
                </Box>
              </Typography>
              <Typography sx={{ color: '#9F97A7', fontSize: '0.9rem', mt: 0.65 }}>
                Daftar tagihan perbaikan yang telah Anda buat.
              </Typography>
            </Box>

            <Box
              sx={{
                px: 2.25,
                py: 1.25,
                borderRadius: '14px',
                border: '1px solid rgba(52,211,153,0.26)',
                bgcolor: 'rgba(16,185,129,0.12)',
              }}
            >
              <Typography sx={{ color: '#8BE4BF', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Total Bill ({bills.length})
              </Typography>
              <Typography sx={{ color: '#34D399', fontSize: '1.35rem', fontWeight: 900, lineHeight: 1.2 }}>
                {formatCurrencyIDR(totalNominal)}
              </Typography>
            </Box>
          </Box>

          {/* Search */}
          <TextField
            fullWidth
            placeholder="Cari merek, plat nomor, atau deskripsi pekerjaan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#7D7586', fontSize: 20 }} />
                </InputAdornment>
              ),
            }}
            sx={{
              mt: 3,
              mb: 2.5,
              '& .MuiOutlinedInput-root': {
                height: 46,
                borderRadius: '10px',
                bgcolor: 'rgba(26,18,34,0.78)',
                '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
                '&:hover fieldset': { borderColor: 'rgba(255,110,137,0.25)' },
              },
              '& input': {
                color: '#EDE7F2',
                fontSize: '0.88rem',
                '&::placeholder': { color: '#7D7586', opacity: 1 },
              },
            }}
          />

          {loading && <LoadingSkeleton rows={3} height={98} />}
          {error && <ErrorState message={error} onRetry={fetchData} />}

          {!loading && !error && filtered.length === 0 && (
            <Box
              sx={{
                py: 6,
                px: 3,
                borderRadius: '14px',
                border: '1px solid rgba(215,72,92,0.2)',
                background: 'rgba(26,14,28,0.52)',
                textAlign: 'center',
              }}
            >
              <ReceiptLongOutlinedIcon sx={{ fontSize: 42, color: '#D95356', mb: 1.25 }} aria-hidden="true" />
              <Typography sx={{ color: '#A99FB4', fontSize: '0.94rem', mb: 2 }}>
                {search.trim()
                  ? 'Tidak ada bill yang sesuai pencarian.'
                  : 'Belum ada bill perbaikan yang dibuat.'}
              </Typography>
              {!search.trim() && (
                <Button
                  onClick={() => navigate('/mekanik/dashboard')}
                  endIcon={<ArrowForwardIcon sx={{ fontSize: '1rem !important' }} />}
                  sx={{
                    px: 2.25,
                    borderRadius: '999px',
                    textTransform: 'none',
                    fontWeight: 700,
                    color: '#FFFFFF',
                    background: 'linear-gradient(100deg, #EC5E63, #C93346)',
                  }}
                >
                  Lihat List Kendaraan
                </Button>
              )}
            </Box>
          )}

          {!loading && !error && filtered.length > 0 && (
            <Box
              component="ul"
              aria-label="Daftar bill mekanik"
              sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.85 }}
            >
              {filtered.map((bill) => (
                <Box
                  component="li"
                  key={bill.id}
                  sx={{
                    p: { xs: 2, sm: 2.5 },
                    borderRadius: '14px',
                    border: '1px solid rgba(215,72,92,0.2)',
                    background: 'linear-gradient(120deg, rgba(24,14,28,0.92), rgba(30,13,25,0.86))',
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    justifyContent: 'space-between',
                    gap: 1.5,
                  }}
                >
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography sx={{ color: '#F8F3FA', fontSize: '1rem', fontWeight: 750 }}>
                      {bill.kendaraan?.merek || '-'}
                    </Typography>
                    <Typography sx={{ color: '#9D95A6', fontFamily: 'monospace', fontSize: '0.78rem', fontWeight: 600 }}>
                      {bill.kendaraan?.plat_nomor || '-'}
                    </Typography>
                    <Typography sx={{ color: '#D8D1DF', fontSize: '0.86rem', mt: 1, lineHeight: 1.5 }}>
                      {bill.deskripsi}
                    </Typography>
                    <Typography sx={{ color: '#7D7586', fontSize: '0.75rem', mt: 0.9 }}>
                      {new Date(bill.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: { xs: 'row', sm: 'column' }, justifyContent: 'space-between', alignItems: { xs: 'center', sm: 'flex-end' }, flexShrink: 0, gap: 1 }}>
                    <Box
                      component="span"
                      sx={{
                        px: 1.6,
                        py: 0.45,
                        borderRadius: '999px',
                        border: '1px solid rgba(52,211,153,0.28)',
                        bgcolor: 'rgba(16,185,129,0.14)',
                        color: '#34D399',
                        fontSize: '0.84rem',
                        fontWeight: 800,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {formatCurrencyIDR(bill.nominal)}
                    </Box>

                    {bill.kerusakan_id && (
                      <Button
                        size="small"
                        onClick={() => navigate(`/mekanik/detailkerusakan/${bill.kerusakan_id}`)}
                        endIcon={<ArrowForwardIcon sx={{ fontSize: '0.9rem !important' }} />}
                        sx={{ textTransform: 'none', color: '#F29A9E', fontSize: '0.78rem', fontWeight: 650, p: 0 }}
                      >
                        Detail Perbaikan
                      </Button>
                    )}
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </MekanikShell>
    </AppLayout>
  );
}

