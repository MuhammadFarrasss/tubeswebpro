import React, { useEffect, useMemo, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import AdminTopBar from '../../components/AdminTopBar';
import { billService } from '../../services/api';
import { LoadingSkeleton, ErrorState } from '../../components/StateComponents';
import {
  Box,
  Button,
  Collapse,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlineOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import SearchIcon from '@mui/icons-material/Search';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';

const fmt = (n) => new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
}).format(Number(n) || 0);

function formatDateLong(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function groupBillsByRepair(bills) {
  const map = new Map();
  for (const bill of bills) {
    const key = bill.kerusakan_id != null ? `repair-${bill.kerusakan_id}` : `bill-${bill.id}`;
    if (!map.has(key)) {
      map.set(key, {
        key,
        kerusakanId: bill.kerusakan_id,
        kendaraan: bill.kendaraan || bill.kerusakan?.kendaraan || null,
        driver: bill.kerusakan?.driver || null,
        mekanik: bill.mekanik || bill.kerusakan?.mekanik || null,
        kendala: Array.isArray(bill.kerusakan?.kendala) ? bill.kerusakan.kendala : [],
        latestDate: bill.created_at,
        total: 0,
        items: [],
        images: [],
      });
    }
    const group = map.get(key);
    group.items.push(bill);
    group.total += Number(bill.nominal) || 0;
    if (bill.gambar) {
      group.images.push({ id: bill.id, src: bill.gambar, label: bill.deskripsi });
    }
    if (bill.created_at && new Date(bill.created_at) > new Date(group.latestDate)) {
      group.latestDate = bill.created_at;
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.latestDate).getTime() - new Date(a.latestDate).getTime(),
  );
}

export default function AdminLaporanBiaya() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState({});
  const [previewImage, setPreviewImage] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await billService.getAll();
      setBills(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Gagal memuat laporan biaya');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  const groups = useMemo(() => groupBillsByRepair(bills), [bills]);

  const filteredGroups = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return groups;
    return groups.filter((group) => {
      const merek = (group.kendaraan?.merek || '').toLowerCase();
      const plat = (group.kendaraan?.plat_nomor || '').toLowerCase();
      const driver = (group.driver?.username || '').toLowerCase();
      const mekanik = (group.mekanik?.username || '').toLowerCase();
      const totalStr = String(group.total);
      const totalFmt = fmt(group.total).toLowerCase();
      const descMatch = group.items.some((b) => (b.deskripsi || '').toLowerCase().includes(query));
      return (
        merek.includes(query)
        || plat.includes(query)
        || driver.includes(query)
        || mekanik.includes(query)
        || totalStr.includes(query)
        || totalFmt.includes(query)
        || descMatch
      );
    });
  }, [groups, search]);

  const toggle = (key) => setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <AppLayout hideNavigation>
      <Box
        component="main"
        aria-label="Laporan Biaya Servis"
        sx={{
          minHeight: '100vh',
          background:
            'radial-gradient(ellipse at 100% 0%, rgba(119,17,48,0.34), transparent 34%), radial-gradient(ellipse at 0% 58%, rgba(105,22,48,0.2), transparent 32%), #0B0612',
        }}
      >
        <AdminTopBar activePath="/admin/laporan-biaya" />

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
              Laporan{' '}
              <Box
                component="span"
                sx={{
                  background: 'linear-gradient(95deg, #FF7A7A 0%, #EE5258 100%)',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Biaya
              </Box>
            </Typography>

            <Typography
              sx={{
                mt: 1,
                color: '#9B94A4',
                fontSize: { xs: '0.94rem', sm: '1.04rem' },
              }}
            >
              Lihat dan kelola laporan biaya operasional
            </Typography>
          </Box>

          {/* Search bar */}
          <TextField
            fullWidth
            placeholder="Cari laporan (merek, plat nomor, driver, mekanik, total biaya)..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Cari laporan biaya servis"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#7D7586', fontSize: 20 }} />
                </InputAdornment>
              ),
            }}
            sx={{
              mt: 3,
              mb: 3,
              '& .MuiOutlinedInput-root': {
                height: 48,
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

          {loading && <LoadingSkeleton rows={4} height={98} />}
          {error && <ErrorState message={error} onRetry={fetchData} />}

          {!loading && !error && filteredGroups.length === 0 && (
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
              <ReceiptLongOutlinedIcon
                sx={{ fontSize: 44, color: '#D95356', mb: 1.5 }}
                aria-hidden="true"
              />
              <Typography sx={{ color: '#9F97A7', fontSize: '0.95rem', fontWeight: 500 }}>
                {search.trim()
                  ? 'Tidak ada laporan biaya yang sesuai pencarian'
                  : 'Belum ada laporan biaya servis'}
              </Typography>
            </Box>
          )}

          {!loading && !error && filteredGroups.length > 0 && (
            <Box
              component="ul"
              aria-label="Daftar laporan biaya servis"
              sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 2 }}
            >
              {filteredGroups.map((group) => {
                const isExpanded = Boolean(expanded[group.key]);
                return (
                  <Box
                    component="li"
                    key={group.key}
                    sx={{
                      borderRadius: '12px',
                      border: '1px solid rgba(215, 72, 92, 0.2)',
                      background: isExpanded
                        ? 'linear-gradient(125deg, rgba(44, 15, 30, 0.94), rgba(28, 12, 24, 0.92))'
                        : 'linear-gradient(115deg, rgba(24, 14, 28, 0.92), rgba(30, 13, 25, 0.86))',
                      overflow: 'hidden',
                      transition: 'border-color 180ms ease, background 180ms ease',
                      '&:hover': {
                        borderColor: 'rgba(235, 92, 108, 0.36)',
                      },
                    }}
                  >
                    {/* Card Header */}
                    <Box
                      sx={{
                        px: { xs: 2, sm: 2.75 },
                        py: { xs: 1.9, sm: 2.2 },
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        justifyContent: 'space-between',
                        gap: 1.75,
                      }}
                    >
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography
                          sx={{
                            color: '#F8F3FA',
                            fontSize: { xs: '0.98rem', sm: '1.05rem' },
                            fontWeight: 750,
                            lineHeight: 1.3,
                          }}
                        >
                          {group.kendaraan?.merek || '-'}
                        </Typography>
                        <Typography
                          sx={{
                            color: '#938A9C',
                            fontSize: '0.78rem',
                            fontWeight: 500,
                            mt: 0.25,
                            letterSpacing: '0.02em',
                          }}
                        >
                          {group.kendaraan?.plat_nomor || '-'}
                        </Typography>

                        <Box
                          sx={{
                            mt: 1.25,
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            gap: { xs: 1.5, sm: 2.5 },
                          }}
                        >
                          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6 }}>
                            <PersonOutlineIcon sx={{ fontSize: 15, color: '#D96468' }} aria-hidden="true" />
                            <Typography sx={{ color: '#9D95A6', fontSize: '0.82rem' }}>
                              Driver:{' '}
                              <Box component="span" sx={{ color: '#D8D1DF', fontWeight: 600 }}>
                                {group.driver?.username || 'N/A'}
                              </Box>
                            </Typography>
                          </Box>

                          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6 }}>
                            <SettingsOutlinedIcon sx={{ fontSize: 15, color: '#D96468' }} aria-hidden="true" />
                            <Typography sx={{ color: '#9D95A6', fontSize: '0.82rem' }}>
                              Mekanik:{' '}
                              <Box component="span" sx={{ color: '#F8F3FA', fontWeight: 700 }}>
                                {group.mekanik?.username || 'N/A'}
                              </Box>
                            </Typography>
                          </Box>
                        </Box>
                      </Box>

                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: { xs: 'row', sm: 'column' },
                          alignItems: { xs: 'center', sm: 'flex-end' },
                          justifyContent: 'space-between',
                          flexShrink: 0,
                          gap: 1.15,
                        }}
                      >
                        <Box
                          component="span"
                          sx={{
                            px: 1.5,
                            py: 0.42,
                            borderRadius: '999px',
                            border: '1px solid rgba(232, 92, 102, 0.28)',
                            bgcolor: 'rgba(182, 52, 68, 0.24)',
                            color: '#F29A9E',
                            fontSize: '0.76rem',
                            fontWeight: 750,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {fmt(group.total)}
                        </Box>

                        <Button
                          size="small"
                          onClick={() => toggle(group.key)}
                          aria-expanded={isExpanded}
                          aria-controls={`detail-${group.key}`}
                          endIcon={(
                            <ExpandMoreIcon
                              sx={{
                                fontSize: '1.05rem !important',
                                transition: 'transform 180ms ease',
                                transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                              }}
                            />
                          )}
                          sx={{
                            p: 0,
                            minWidth: 0,
                            textTransform: 'none',
                            color: '#DF6D70',
                            fontSize: '0.82rem',
                            fontWeight: 650,
                            '&:hover': {
                              background: 'transparent',
                              color: '#FF8A8D',
                            },
                          }}
                        >
                          {isExpanded ? 'Sembunyikan' : 'Lihat Detail'}
                        </Button>
                      </Box>
                    </Box>

                    {/* Expandable Detail */}
                    <Collapse in={isExpanded} id={`detail-${group.key}`}>
                      <Box
                        sx={{
                          px: { xs: 2, sm: 2.75 },
                          pb: 2.25,
                          pt: 1.5,
                          borderTop: '1px solid rgba(255, 110, 137, 0.14)',
                          display: 'grid',
                          gap: 1.75,
                        }}
                      >
                        {/* Detail Biaya */}
                        <Box
                          sx={{
                            p: { xs: 1.5, sm: 2 },
                            borderRadius: '10px',
                            border: '1px solid rgba(220, 75, 90, 0.18)',
                            bgcolor: 'rgba(18, 10, 22, 0.44)',
                          }}
                        >
                          <Typography
                            sx={{
                              color: '#DF6D70',
                              fontSize: '0.8rem',
                              fontWeight: 700,
                              mb: 1.25,
                            }}
                          >
                            Detail Biaya ({group.items.length}):
                          </Typography>

                          <Box sx={{ display: 'grid', gap: 1 }}>
                            {group.items.map((bill, idx) => (
                              <Box
                                key={bill.id}
                                sx={{
                                  px: 1.5,
                                  py: 1.25,
                                  borderRadius: '8px',
                                  bgcolor: 'rgba(10, 8, 16, 0.42)',
                                  border: '1px solid rgba(255, 255, 255, 0.04)',
                                  display: 'flex',
                                  alignItems: 'flex-start',
                                  gap: 1.25,
                                }}
                              >
                                <Box
                                  sx={{
                                    width: 22,
                                    height: 22,
                                    mt: 0.15,
                                    flexShrink: 0,
                                    borderRadius: '50%',
                                    bgcolor: 'rgba(215, 72, 92, 0.24)',
                                    color: '#F29A9E',
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    display: 'grid',
                                    placeItems: 'center',
                                  }}
                                >
                                  {idx + 1}
                                </Box>
                                <Box sx={{ minWidth: 0, flex: 1 }}>
                                  <Typography sx={{ color: '#F8F3FA', fontSize: '0.85rem', fontWeight: 650 }}>
                                    {bill.deskripsi}
                                  </Typography>
                                  {group.kendala.length > 0 && idx === 0 && (
                                    <Typography sx={{ color: '#9D95A6', fontSize: '0.78rem', mt: 0.25 }}>
                                      Kendala: {group.kendala.map((k) => k.name).join(', ')}
                                    </Typography>
                                  )}
                                  <Typography sx={{ color: '#F8F3FA', fontSize: '0.84rem', fontWeight: 750, mt: 0.55 }}>
                                    {fmt(bill.nominal)}
                                  </Typography>
                                </Box>
                              </Box>
                            ))}
                          </Box>
                        </Box>

                        {/* Bukti Bill */}
                        <Box
                          sx={{
                            p: { xs: 1.5, sm: 2 },
                            borderRadius: '10px',
                            border: '1px solid rgba(220, 75, 90, 0.18)',
                            bgcolor: 'rgba(18, 10, 22, 0.44)',
                          }}
                        >
                          <Typography
                            sx={{
                              color: '#DF6D70',
                              fontSize: '0.8rem',
                              fontWeight: 700,
                              mb: 1.25,
                            }}
                          >
                            Bukti Bill:
                          </Typography>

                          {group.images.length > 0 ? (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                              {group.images.map((img) => (
                                <Box
                                  key={img.id}
                                  component="button"
                                  type="button"
                                  onClick={() => setPreviewImage(img)}
                                  aria-label={`Lihat bukti bill ${img.label}`}
                                  sx={{
                                    p: 0,
                                    border: '1px solid rgba(255,255,255,0.12)',
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                    bgcolor: '#0D0A14',
                                    cursor: 'pointer',
                                    maxWidth: 280,
                                    transition: 'border-color 180ms ease',
                                    '&:hover': { borderColor: 'rgba(235, 92, 108, 0.5)' },
                                  }}
                                >
                                  <Box
                                    component="img"
                                    src={img.src}
                                    alt={img.label || 'Bukti bill'}
                                    sx={{ display: 'block', width: '100%', maxHeight: 160, objectFit: 'cover' }}
                                  />
                                </Box>
                              ))}
                            </Box>
                          ) : (
                            <Typography sx={{ color: '#8E8699', fontSize: '0.82rem', fontStyle: 'italic' }}>
                              Tidak ada bukti bill yang diunggah
                            </Typography>
                          )}
                        </Box>

                        {/* Date footer */}
                        <Typography sx={{ textAlign: 'right', color: '#8E8699', fontSize: '0.76rem' }}>
                          {formatDateLong(group.latestDate)}
                        </Typography>
                      </Box>
                    </Collapse>
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>

        {/* Image preview dialog */}
        <Dialog
          open={Boolean(previewImage)}
          onClose={() => setPreviewImage(null)}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              background: '#161122',
              border: '1px solid rgba(255,110,137,0.2)',
              borderRadius: '16px',
              color: '#F8F3FA',
            },
          }}
        >
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '0.98rem' }}>
              Bukti Bill
            </Typography>
            <IconButton onClick={() => setPreviewImage(null)} aria-label="Tutup pratinjau" size="small" sx={{ color: '#9D95A6' }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            {previewImage && (
              <Box
                component="img"
                src={previewImage.src}
                alt={previewImage.label || 'Bukti bill'}
                sx={{ width: '100%', maxHeight: '72vh', objectFit: 'contain', borderRadius: '8px' }}
              />
            )}
          </DialogContent>
        </Dialog>
      </Box>
    </AppLayout>
  );
}

// [Commit 9/15] Header judul dan subjudul modul laporan pengeluaran bengkel
export const LAPORAN_HEADER = { title: 'Laporan Biaya Perbaikan', subtitle: 'Rekapitulasi total pengeluaran servis armada' };

// [Commit 10/15] Helper format rupiah presisi tanpa digit desimal (akuntansi IDR)
export const formatCurrencyIDR = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0);

// [Commit 11/15] Parameter konfigurasi pemanggilan data bill invoice servis dari API
export const BILL_QUERY_CONFIG = { sortBy: 'created_at', order: 'desc' };

// [Commit 12/15] Fungsi komputasi total pengeluaran kumulatif dari seluruh invoice tagihan
export const calculateTotalPengeluaran = (billList) => (billList || []).reduce((acc, b) => acc + (Number(b.nominal) || 0), 0);

// [Commit 13/15] Styling kartu ringkasan total biaya pengeluaran armada bengkel
export const SUMMARY_CARD_THEME = { gradient: 'linear-gradient(135deg,#065F46,#10B981)', iconColor: '#A7F3D0' };

// [Commit 14/15] Helper ekstraksi detail kendaraan pada item invoice tagihan perbaikan
export const getBillVehicleInfo = (bill) => `${bill.kendaraan?.merek || 'Kendaraan'} (${bill.kendaraan?.plat_nomor || '-'})`;

// [Commit 15/15] Pesan informasi tampilan saat belum ada tagihan biaya perbaikan
export const EMPTY_BILL_MESSAGE = 'Belum ada riwayat tagihan perbaikan yang tercatat.';
