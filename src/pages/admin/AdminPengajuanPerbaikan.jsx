import React, { useEffect, useMemo, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import AdminTopBar from '../../components/AdminTopBar';
import { kerusakanService, userService } from '../../services/api';
import { LoadingSkeleton, ErrorState } from '../../components/StateComponents';
import {
  Box,
  Button,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlineOutlined';
import SearchIcon from '@mui/icons-material/Search';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { toast } from 'react-toastify';

const ITEMS_PER_PAGE = 3;

const STATUS_BADGE = {
  Pending: {
    label: 'Pending',
    bg: 'rgba(245, 158, 11, 0.16)',
    color: '#FBBF24',
    border: 'rgba(251, 191, 36, 0.28)',
  },
  Perbaikan: {
    label: 'Perbaikan',
    bg: 'rgba(217, 119, 6, 0.2)',
    color: '#FBBF24',
    border: 'rgba(251, 191, 36, 0.24)',
  },
  Normal: {
    label: 'Normal',
    bg: 'rgba(16, 185, 129, 0.18)',
    color: '#34D399',
    border: 'rgba(52, 211, 153, 0.26)',
  },
};

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 9) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  const pages = [1];
  const start = Math.max(2, currentPage - 2);
  const end = Math.min(totalPages - 1, currentPage + 2);
  if (start > 2) pages.push('ellipsis-start');
  for (let i = start; i <= end; i += 1) pages.push(i);
  if (end < totalPages - 1) pages.push('ellipsis-end');
  pages.push(totalPages);
  return pages;
}

function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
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
        px: 1.45,
        py: 0.4,
        borderRadius: '999px',
        fontSize: '0.76rem',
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

function RepairCard({ item, isExpanded, onToggle, onApprove, showApprove = false }) {
  const kendalaList = Array.isArray(item.kendala) ? item.kendala : [];

  return (
    <Box
      component="li"
      sx={{
        borderRadius: '12px',
        border: '1px solid rgba(215, 72, 92, 0.2)',
        background: 'linear-gradient(115deg, rgba(24, 14, 28, 0.92), rgba(30, 13, 25, 0.86))',
        overflow: 'hidden',
        transition: 'border-color 180ms ease, background 180ms ease',
        '&:hover': {
          borderColor: 'rgba(235, 92, 108, 0.36)',
        },
      }}
    >
      <Box
        sx={{
          px: { xs: 2, sm: 2.75 },
          py: { xs: 1.9, sm: 2.15 },
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          gap: { xs: 1.5, sm: 2 },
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
            {item.kendaraan?.merek || '-'}
          </Typography>
          <Typography
            sx={{
              color: '#938A9C',
              fontSize: '0.78rem',
              fontWeight: 500,
              mt: 0.3,
              letterSpacing: '0.02em',
            }}
          >
            {item.kendaraan?.plat_nomor || '-'}
          </Typography>

          <Box
            sx={{
              mt: 1.4,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: { xs: 1.5, sm: 2.5 },
            }}
          >
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6 }}>
              <PersonOutlineIcon sx={{ fontSize: 15, color: '#D96468' }} />
              <Typography sx={{ color: '#9D95A6', fontSize: '0.82rem' }}>
                Driver:{' '}
                <Box component="span" sx={{ color: '#D8D1DF', fontWeight: 600 }}>
                  {item.driver?.username || 'N/A'}
                </Box>
              </Typography>
            </Box>

            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6 }}>
              <SettingsOutlinedIcon sx={{ fontSize: 15, color: '#D96468' }} />
              <Typography sx={{ color: '#9D95A6', fontSize: '0.82rem' }}>
                Mekanik:{' '}
                <Box component="span" sx={{ color: '#F8F3FA', fontWeight: 700 }}>
                  {item.mekanik?.username || 'N/A'}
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
            gap: 1.25,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <StatusPill status={item.status} />
            {showApprove && (
              <Button
                variant="contained"
                size="small"
                startIcon={<CheckCircleIcon sx={{ fontSize: '1rem !important' }} />}
                onClick={() => onApprove(item)}
                aria-label={`Approve pengajuan ${item.kendaraan?.merek || ''}`}
                sx={{
                  px: 1.6,
                  py: 0.45,
                  borderRadius: '999px',
                  textTransform: 'none',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  background: 'linear-gradient(100deg, #E84D56, #C93346)',
                  boxShadow: '0 8px 18px rgba(212, 55, 76, 0.25)',
                  '&:hover': {
                    background: 'linear-gradient(100deg, #D93F48, #B8293C)',
                  },
                }}
              >
                Approve
              </Button>
            )}
          </Box>

          <Button
            size="small"
            onClick={() => onToggle(item.id)}
            aria-expanded={isExpanded}
            aria-controls={`detail-${item.id}`}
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
            {isExpanded ? 'Tutup Detail' : 'Lihat Detail'}
          </Button>
        </Box>
      </Box>

      <Collapse in={isExpanded} id={`detail-${item.id}`}>
        <Box
          sx={{
            px: { xs: 2, sm: 2.75 },
            pb: 2.25,
            pt: 1.75,
            borderTop: '1px solid rgba(255, 110, 137, 0.12)',
            background: 'rgba(11, 7, 18, 0.32)',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 3,
              mb: kendalaList.length > 0 ? 1.75 : 0,
            }}
          >
            <Box sx={{ flex: '1 1 260px' }}>
              <Typography
                sx={{
                  color: '#8E8699',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  mb: 0.4,
                }}
              >
                Catatan
              </Typography>
              <Typography sx={{ color: '#D8D1DF', fontSize: '0.88rem', lineHeight: 1.55 }}>
                {item.catatan || '-'}
              </Typography>
            </Box>

            <Box>
              <Typography
                sx={{
                  color: '#8E8699',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  mb: 0.4,
                }}
              >
                Tanggal Pengajuan
              </Typography>
              <Typography sx={{ color: '#D8D1DF', fontSize: '0.88rem' }}>
                {formatDate(item.created_at)}
              </Typography>
            </Box>
          </Box>

          {kendalaList.length > 0 && (
            <Box>
              <Typography
                sx={{
                  color: '#8E8699',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  mb: 1,
                }}
              >
                Kendala
              </Typography>
              <Box
                component="ul"
                aria-label="Daftar kendala"
                sx={{
                  listStyle: 'none',
                  p: 0,
                  m: 0,
                  display: 'grid',
                  gap: 1,
                }}
              >
                {kendalaList.map((k, idx) => (
                  <Box
                    component="li"
                    key={`${item.id}-kendala-${idx}`}
                    sx={{
                      px: 1.6,
                      py: 1.2,
                      borderRadius: '10px',
                      border: '1px solid rgba(220, 75, 90, 0.2)',
                      background: 'rgba(170, 43, 45, 0.08)',
                    }}
                  >
                    <Typography sx={{ color: '#F8F3FA', fontSize: '0.88rem', fontWeight: 650 }}>
                      {k.name}
                    </Typography>
                    {k.description && (
                      <Typography sx={{ color: '#9D95A6', fontSize: '0.8rem', mt: 0.25 }}>
                        {k.description}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            </Box>
          )}
        </Box>
      </Collapse>
    </Box>
  );
}

export default function AdminPengajuanPerbaikan() {
  const [kerusakans, setKerusakans] = useState([]);
  const [mekaniks, setMekaniks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState({});
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [modalItem, setModalItem] = useState(null);
  const [selectedMekanik, setSelectedMekanik] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [mekanikError, setMekanikError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [k, m] = await Promise.all([
        kerusakanService.getAll(),
        userService.getAll({ role: 'Mekanik' }),
      ]);
      setKerusakans(Array.isArray(k.data) ? k.data : []);
      setMekaniks(Array.isArray(m.data) ? m.data : []);
    } catch (err) {
      setError(err.message || 'Gagal memuat data pengajuan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  const pendingItems = useMemo(
    () => kerusakans.filter((item) => item.status === 'Pending' && !item.is_accept),
    [kerusakans],
  );

  const repairItems = useMemo(
    () => kerusakans.filter((item) => item.status !== 'Pending' && item.status !== 'Cancelled'),
    [kerusakans],
  );

  const filteredRepairs = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return repairItems;
    return repairItems.filter((item) => {
      const merek = (item.kendaraan?.merek || '').toLowerCase();
      const plat = (item.kendaraan?.plat_nomor || '').toLowerCase();
      const driver = (item.driver?.username || '').toLowerCase();
      const mekanik = (item.mekanik?.username || '').toLowerCase();
      return (
        merek.includes(query)
        || plat.includes(query)
        || driver.includes(query)
        || mekanik.includes(query)
      );
    });
  }, [repairItems, search]);

  const totalPages = Math.max(1, Math.ceil(filteredRepairs.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedRepairs = filteredRepairs.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const rangeStart = filteredRepairs.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + ITEMS_PER_PAGE, filteredRepairs.length);
  const pageNumbers = getPageNumbers(safePage, totalPages);

  const toggle = (id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const openApprove = (item) => {
    setModalItem(item);
    setSelectedMekanik('');
    setMekanikError('');
  };

  const handleApprove = async () => {
    if (!selectedMekanik) {
      setMekanikError('Pilih mekanik terlebih dahulu');
      return;
    }
    setSubmitting(true);
    try {
      await kerusakanService.approve(modalItem.id, Number(selectedMekanik));
      toast.success('Pengajuan berhasil di-approve!');
      setModalItem(null);
      void fetchData();
    } catch (err) {
      toast.error(err.message || 'Terjadi kesalahan');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setPage(1);
  };

  return (
    <AppLayout hideNavigation>
      <Box
        component="main"
        aria-label="Pengajuan Perbaikan"
        sx={{
          minHeight: '100vh',
          background:
            'radial-gradient(ellipse at 100% 0%, rgba(119,17,48,0.34), transparent 34%), radial-gradient(ellipse at 0% 58%, rgba(105,22,48,0.2), transparent 32%), #0B0612',
        }}
      >
        <AdminTopBar activePath="/admin/pengajuan-perbaikan" />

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
                Perbaikan
              </Box>
            </Typography>

            <Typography
              sx={{
                mt: 1,
                color: '#9B94A4',
                fontSize: { xs: '0.94rem', sm: '1.04rem' },
              }}
            >
              Kelola semua pengajuan perbaikan yang masuk
            </Typography>
          </Box>

          {/* Pending requests section */}
          <Box component="section" aria-label="Pengajuan perbaikan masuk" sx={{ mt: 2.75 }}>
            {loading && <LoadingSkeleton rows={2} height={100} />}
            {error && <ErrorState message={error} onRetry={fetchData} />}

            {!loading && !error && pendingItems.length === 0 && (
              <Box
                sx={{
                  minHeight: 170,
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
                <DescriptionOutlinedIcon
                  sx={{ fontSize: 44, color: '#D95356', mb: 1.5 }}
                  aria-hidden="true"
                />
                <Typography sx={{ color: '#9F97A7', fontSize: '0.95rem', fontWeight: 500 }}>
                  Belum ada pengajuan perbaikan
                </Typography>
              </Box>
            )}

            {!loading && !error && pendingItems.length > 0 && (
              <Box
                component="ul"
                aria-label="Daftar pengajuan menunggu persetujuan"
                sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.75 }}
              >
                {pendingItems.map((item) => (
                  <RepairCard
                    key={item.id}
                    item={item}
                    isExpanded={Boolean(expanded[item.id])}
                    onToggle={toggle}
                    onApprove={openApprove}
                    showApprove
                  />
                ))}
              </Box>
            )}
          </Box>

          {/* Divider */}
          <Box sx={{ mt: 5.5, mb: 4.5, borderTop: '1px solid rgba(255, 255, 255, 0.06)' }} />

          {/* Sedang Diperbaiki section */}
          <Box component="section" aria-label="Sedang Diperbaiki">
            <Typography
              component="h2"
              sx={{
                color: '#F8F3FA',
                fontSize: { xs: '1.35rem', sm: '1.55rem' },
                fontWeight: 800,
                letterSpacing: '-0.02em',
                lineHeight: 1.2,
              }}
            >
              Sedang Diperbaiki
            </Typography>
            <Typography sx={{ color: '#8E8799', fontSize: '0.88rem', mt: 0.45 }}>
              Daftar kendaraan yang sedang dalam proses perbaikan
            </Typography>

            {/* Search bar */}
            <TextField
              fullWidth
              placeholder="Cari kendaraan (merek, plat nomor, driver, mekanik)..."
              value={search}
              onChange={handleSearchChange}
              aria-label="Cari kendaraan sedang diperbaiki"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: '#7D7586', fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                mt: 2.5,
                mb: 2.5,
                '& .MuiOutlinedInput-root': {
                  height: 48,
                  borderRadius: '10px',
                  backgroundColor: 'rgba(26, 18, 34, 0.72)',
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

            {loading && <LoadingSkeleton rows={3} height={96} />}

            {!loading && !error && filteredRepairs.length === 0 && (
              <Box
                sx={{
                  py: 5,
                  px: 3,
                  borderRadius: '12px',
                  border: '1px solid rgba(215, 72, 92, 0.16)',
                  background: 'rgba(24, 14, 28, 0.6)',
                  textAlign: 'center',
                }}
              >
                <Typography sx={{ color: '#9D95A6', fontSize: '0.92rem' }}>
                  {search.trim()
                    ? 'Tidak ada kendaraan yang sesuai dengan pencarian'
                    : 'Belum ada kendaraan dalam proses perbaikan'}
                </Typography>
              </Box>
            )}

            {!loading && !error && paginatedRepairs.length > 0 && (
              <>
                <Box
                  component="ul"
                  aria-label="Daftar kendaraan sedang diperbaiki"
                  sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.85 }}
                >
                  {paginatedRepairs.map((item) => (
                    <RepairCard
                      key={item.id}
                      item={item}
                      isExpanded={Boolean(expanded[item.id])}
                      onToggle={toggle}
                      onApprove={openApprove}
                    />
                  ))}
                </Box>

                {/* Pagination footer */}
                <Box
                  sx={{
                    mt: 3.5,
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                  }}
                >
                  <Typography sx={{ color: '#9B93A4', fontSize: '0.84rem' }}>
                    Menampilkan {rangeStart}-{rangeEnd} dari {filteredRepairs.length} kendaraan
                  </Typography>

                  <Box
                    role="navigation"
                    aria-label="Pagination kendaraan"
                    sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}
                  >
                    <IconButton
                      size="small"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      aria-label="Halaman sebelumnya"
                      sx={{
                        width: 34,
                        height: 34,
                        borderRadius: '8px',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: '#B8AFC2',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.06)' },
                        '&.Mui-disabled': { color: 'rgba(184,175,194,0.3)', borderColor: 'rgba(255,255,255,0.05)' },
                      }}
                    >
                      <ChevronLeftIcon fontSize="small" />
                    </IconButton>

                    {pageNumbers.map((num) => {
                      if (typeof num === 'string') {
                        return (
                          <Typography key={num} sx={{ px: 0.5, color: '#7D7586', fontSize: '0.85rem' }}>
                            ...
                          </Typography>
                        );
                      }
                      const isActive = num === safePage;
                      return (
                        <Button
                          key={num}
                          onClick={() => setPage(num)}
                          aria-current={isActive ? 'page' : undefined}
                          aria-label={`Halaman ${num}`}
                          sx={{
                            minWidth: 34,
                            width: 34,
                            height: 34,
                            p: 0,
                            borderRadius: '8px',
                            fontSize: '0.84rem',
                            fontWeight: isActive ? 750 : 500,
                            color: isActive ? '#FFFFFF' : '#9B93A4',
                            background: isActive
                              ? 'linear-gradient(135deg, #DC4C4E, #C93A44)'
                              : 'transparent',
                            boxShadow: isActive ? '0 4px 14px rgba(212, 62, 72, 0.35)' : 'none',
                            '&:hover': {
                              background: isActive
                                ? 'linear-gradient(135deg, #CC4244, #B8313A)'
                                : 'rgba(255,255,255,0.06)',
                              color: '#FFFFFF',
                            },
                          }}
                        >
                          {num}
                        </Button>
                      );
                    })}

                    <IconButton
                      size="small"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      aria-label="Halaman berikutnya"
                      sx={{
                        width: 34,
                        height: 34,
                        borderRadius: '8px',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: '#B8AFC2',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.06)' },
                        '&.Mui-disabled': { color: 'rgba(184,175,194,0.3)', borderColor: 'rgba(255,255,255,0.05)' },
                      }}
                    >
                      <ChevronRightIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              </>
            )}
          </Box>
        </Box>

        {/* Approve dialog */}
        <Dialog
          open={Boolean(modalItem)}
          onClose={() => setModalItem(null)}
          maxWidth="xs"
          fullWidth
          aria-labelledby="approve-dialog-title"
          PaperProps={{
            sx: {
              background: '#161122',
              border: '1px solid rgba(255,110,137,0.2)',
              borderRadius: '18px',
              color: '#F8F3FA',
            },
          }}
        >
          <DialogTitle id="approve-dialog-title" sx={{ fontWeight: 800, color: '#F8F3FA' }}>
            Assign Mekanik
          </DialogTitle>
          <DialogContent>
            <Typography sx={{ color: '#9D95A6', mb: 2, fontSize: '0.88rem' }}>
              Kendaraan:{' '}
              <strong style={{ color: '#F8F3FA' }}>{modalItem?.kendaraan?.merek || '-'}</strong>
            </Typography>
            <FormControl fullWidth error={Boolean(mekanikError)} required aria-required="true">
              <InputLabel id="mekanik-select-label" sx={{ color: '#9D95A6' }}>
                Pilih Mekanik
              </InputLabel>
              <Select
                labelId="mekanik-select-label"
                value={selectedMekanik}
                onChange={(e) => {
                  setSelectedMekanik(e.target.value);
                  setMekanikError('');
                }}
                label="Pilih Mekanik"
                sx={{
                  color: '#F8F3FA',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.14)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,110,137,0.4)' },
                }}
              >
                {mekaniks.map((m) => (
                  <MenuItem key={m.id} value={m.id}>
                    {m.username}
                  </MenuItem>
                ))}
              </Select>
              {mekanikError && (
                <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                  {mekanikError}
                </Typography>
              )}
            </FormControl>
          </DialogContent>
          <DialogActions sx={{ pb: 2.25, px: 2.5, gap: 1 }}>
            <Button
              onClick={() => setModalItem(null)}
              sx={{ color: '#9D95A6', textTransform: 'none' }}
              disabled={submitting}
            >
              Batal
            </Button>
            <Button
              variant="contained"
              onClick={handleApprove}
              disabled={submitting}
              sx={{
                px: 2.25,
                borderRadius: '10px',
                textTransform: 'none',
                fontWeight: 700,
                background: 'linear-gradient(100deg, #E84D56, #C93346)',
                '&:hover': { background: 'linear-gradient(100deg, #D93F48, #B8293C)' },
              }}
            >
              {submitting ? 'Memproses...' : 'Approve'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AppLayout>
  );
}

// [Commit 1/15] Konstanta filter tab pengajuan kerusakan armada bengkel
export const PERBAIKAN_TABS = ['Semua', 'Pending', 'Perbaikan', 'Normal'];

// [Commit 2/15] Pemetaan label status verifikasi laporan dan warna indikator alert
export const PERBAIKAN_STATUS_META = {
  Pending: { label: 'Menunggu Persetujuan', severity: 'warning' },
  Perbaikan: { label: 'Dalam Pengerjaan', severity: 'error' },
  Normal: { label: 'Selesai Diperbaiki', severity: 'success' },
};

// [Commit 3/15] Helper ekstraksi daftar mekanik yang siap menerima tugas servis
export const extractActiveMekaniks = (users) => (users || []).filter((u) => u.role === 'Mekanik');

// [Commit 4/15] Konstanta judul dialog konfirmasi penugasan mekanik lapangan
export const ASSIGN_MODAL_TITLE = 'Persetujuan & Penugasan Mekanik';

// [Commit 5/15] Validasi kelayakan mekanik sebelum konfirmasi persetujuan diajukan
export const validateMekanikAssignment = (mekanikId) => Boolean(mekanikId && String(mekanikId).trim().length > 0);

// [Commit 6/15] Helper hitung jumlah item kendala pada laporan kendaraan
export const countKendalaItems = (kendalaList) => (kendalaList || []).length;

// [Commit 7/15] Skema styling chip kendala kerusakan kendaraan pada daftar antrean
export const KENDALA_CHIP_STYLE = { background: 'rgba(239,68,68,0.1)', color: '#EF4444', fontWeight: 600 };

// [Commit 8/15] Konstanta pesan feedback sukses penugasan mekanik ke kendaraan
export const ASSIGN_SUCCESS_FEEDBACK = 'Mekanik berhasil ditugaskan untuk perbaikan!';
