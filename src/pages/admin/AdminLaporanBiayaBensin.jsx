import React, { useEffect, useMemo, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import AdminTopBar from '../../components/AdminTopBar';
import { bensinService } from '../../services/api';
import { LoadingSkeleton, ErrorState } from '../../components/StateComponents';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Link,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloseIcon from '@mui/icons-material/Close';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import LocalGasStationOutlinedIcon from '@mui/icons-material/LocalGasStationOutlined';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { toast } from 'react-toastify';

const ITEMS_PER_PAGE = 5;
const MAX_IMAGE_SIZE = 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const fmt = (n) => new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
}).format(Number(n) || 0);

const STATUS_BADGE = {
  Pending: {
    label: 'Menunggu',
    bg: 'rgba(245, 158, 11, 0.18)',
    color: '#FBBF24',
    border: 'rgba(251, 191, 36, 0.28)',
  },
  Selesai: {
    label: 'Selesai',
    bg: 'rgba(16, 185, 129, 0.18)',
    color: '#34D399',
    border: 'rgba(52, 211, 153, 0.26)',
  },
  Diterima: {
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

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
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
    month: 'long',
    year: 'numeric',
  });
}

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Gagal membaca file bukti transfer'));
    reader.readAsDataURL(file);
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
        px: 1.2,
        py: 0.28,
        borderRadius: '999px',
        fontSize: '0.72rem',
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

export default function AdminLaporanBiayaBensin() {
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [previewModal, setPreviewModal] = useState(null);
  const [reimburseTarget, setReimburseTarget] = useState(null);
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState(null);
  const [proofError, setProofError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bensinService.getAll();
      setReceipts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Gagal memuat laporan biaya bensin');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  useEffect(() => () => {
    if (proofPreview) URL.revokeObjectURL(proofPreview);
  }, [proofPreview]);

  const filteredReceipts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return receipts;
    return receipts.filter((item) => {
      const driver = (item.driver?.username || '').toLowerCase();
      const bank = (item.bank || '').toLowerCase();
      const rek = (item.no_rekening || '').toLowerCase();
      const merek = (item.kendaraan?.merek || '').toLowerCase();
      const plat = (item.kendaraan?.plat_nomor || '').toLowerCase();
      return (
        driver.includes(query)
        || bank.includes(query)
        || rek.includes(query)
        || merek.includes(query)
        || plat.includes(query)
      );
    });
  }, [receipts, search]);

  const totalPages = Math.max(1, Math.ceil(filteredReceipts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedReceipts = filteredReceipts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const rangeStart = filteredReceipts.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + ITEMS_PER_PAGE, filteredReceipts.length);
  const pageNumbers = getPageNumbers(safePage, totalPages);

  const openReimburseModal = (item) => {
    setReimburseTarget(item);
    setProofFile(null);
    setProofPreview(null);
    setProofError('');
  };

  const closeReimburseModal = () => {
    if (submitting) return;
    setReimburseTarget(null);
    setProofFile(null);
    setProofPreview(null);
    setProofError('');
  };

  const handleProofChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setProofFile(null);
      setProofPreview(null);
      setProofError('Gunakan gambar JPEG, PNG, atau WebP');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setProofFile(null);
      setProofPreview(null);
      setProofError('Ukuran gambar maksimum 1 MB');
      return;
    }
    setProofFile(file);
    setProofPreview(URL.createObjectURL(file));
    setProofError('');
  };

  const handleSubmitReimburse = async () => {
    if (!proofFile) {
      setProofError('Bukti transfer reimburse wajib diunggah sebelum menyelesaikan');
      return;
    }
    setSubmitting(true);
    try {
      const dataUrl = await readImageAsDataUrl(proofFile);
      const { data } = await bensinService.reimburse(reimburseTarget.id, dataUrl);
      setReceipts((current) => current.map((row) => (row.id === reimburseTarget.id ? data : row)));
      toast.success('Reimburse bensin berhasil diselesaikan!');
      setReimburseTarget(null);
      setProofFile(null);
      setProofPreview(null);
      setProofError('');
    } catch (err) {
      toast.error(err.message || 'Gagal memproses reimburse');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyAccount = async (accountNumber) => {
    try {
      await navigator.clipboard.writeText(accountNumber);
      toast.success('Nomor rekening disalin');
    } catch {
      toast.error('Gagal menyalin nomor rekening');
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
        aria-label="Laporan Biaya Bensin"
        sx={{
          minHeight: '100vh',
          background:
            'radial-gradient(ellipse at 100% 0%, rgba(119,17,48,0.34), transparent 34%), radial-gradient(ellipse at 0% 58%, rgba(105,22,48,0.2), transparent 32%), #0B0612',
        }}
      >
        <AdminTopBar activePath="/admin/laporan-biaya-bensin" />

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
                Biaya Bensin
              </Box>
            </Typography>

            <Typography
              sx={{
                mt: 1,
                color: '#9B94A4',
                fontSize: { xs: '0.94rem', sm: '1.04rem' },
              }}
            >
              Kelola dan pantau pengajuan reimburse bensin driver
            </Typography>
          </Box>

          {/* Search bar */}
          <TextField
            fullWidth
            placeholder="Cari berdasarkan nama driver, bank, atau nomor rekening..."
            value={search}
            onChange={handleSearchChange}
            aria-label="Cari pengajuan reimburse bensin"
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

          {loading && <LoadingSkeleton rows={5} height={92} />}
          {error && <ErrorState message={error} onRetry={fetchData} />}

          {!loading && !error && filteredReceipts.length === 0 && (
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
              <LocalGasStationOutlinedIcon
                sx={{ fontSize: 44, color: '#D95356', mb: 1.5 }}
                aria-hidden="true"
              />
              <Typography sx={{ color: '#9F97A7', fontSize: '0.95rem', fontWeight: 500 }}>
                {search.trim()
                  ? 'Tidak ada pengajuan reimburse yang sesuai pencarian'
                  : 'Belum ada pengajuan reimburse bensin'}
              </Typography>
            </Box>
          )}

          {!loading && !error && paginatedReceipts.length > 0 && (
            <>
              <Box
                component="ul"
                aria-label="Daftar pengajuan reimburse bensin"
                sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.85 }}
              >
                {paginatedReceipts.map((item) => {
                  const isCompleted = item.status === 'Selesai' || item.status === 'Diterima';
                  const isCancelled = item.status === 'Cancelled';
                  return (
                    <Box
                      component="li"
                      key={item.id}
                      sx={{
                        px: { xs: 2, sm: 2.5 },
                        py: { xs: 1.85, sm: 2 },
                        borderRadius: '12px',
                        border: '1px solid rgba(215, 72, 92, 0.2)',
                        background: 'linear-gradient(115deg, rgba(24, 14, 28, 0.92), rgba(30, 13, 25, 0.86))',
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        justifyContent: 'space-between',
                        alignItems: { xs: 'stretch', sm: 'center' },
                        gap: 2,
                        transition: 'border-color 180ms ease',
                        '&:hover': {
                          borderColor: 'rgba(235, 92, 108, 0.36)',
                        },
                      }}
                    >
                      {/* Left: thumbnail + info */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0, flex: 1 }}>
                        <Box
                          component={item.gambar ? 'button' : 'div'}
                          type={item.gambar ? 'button' : undefined}
                          onClick={item.gambar ? () => setPreviewModal({
                            title: `Bukti Resi Bensin - ${item.driver?.username || 'Driver'}`,
                            src: item.gambar,
                          }) : undefined}
                          aria-label={item.gambar ? `Lihat resi bensin ${item.driver?.username || ''}` : undefined}
                          sx={{
                            p: 0,
                            width: 58,
                            height: 58,
                            flexShrink: 0,
                            borderRadius: '10px',
                            overflow: 'hidden',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            bgcolor: 'rgba(15, 11, 22, 0.9)',
                            display: 'grid',
                            placeItems: 'center',
                            cursor: item.gambar ? 'pointer' : 'default',
                            '&:hover': item.gambar ? { borderColor: 'rgba(235, 92, 108, 0.5)' } : undefined,
                          }}
                        >
                          {item.gambar ? (
                            <Box
                              component="img"
                              src={item.gambar}
                              alt={`Resi bensin ${item.driver?.username || ''}`}
                              sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            />
                          ) : (
                            <LocalGasStationOutlinedIcon sx={{ color: '#D95356', fontSize: 26 }} />
                          )}
                        </Box>

                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          {/* Driver name + status pill */}
                          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                            <Typography
                              sx={{
                                color: '#F8F3FA',
                                fontSize: '0.98rem',
                                fontWeight: 750,
                                lineHeight: 1.25,
                              }}
                            >
                              {item.driver?.username || 'N/A'}
                            </Typography>
                            <StatusPill status={item.status} />
                            <Typography sx={{ color: '#F29A9E', fontSize: '0.82rem', fontWeight: 700 }}>
                              {fmt(item.nominal)}
                            </Typography>
                          </Box>

                          {/* Bank, Account number, Date */}
                          <Box
                            sx={{
                              mt: 0.7,
                              display: 'flex',
                              flexWrap: 'wrap',
                              alignItems: 'center',
                              gap: { xs: 1, sm: 1.75 },
                              color: '#B5ACBE',
                              fontSize: '0.8rem',
                            }}
                          >
                            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6 }}>
                              <AccountBalanceOutlinedIcon sx={{ fontSize: 15, color: '#D96468' }} aria-hidden="true" />
                              <Box component="span" sx={{ fontWeight: 600 }}>
                                {item.bank || 'Rekening belum diisi'}
                              </Box>
                            </Box>

                            {item.no_rekening && (
                              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4 }}>
                                <Box component="span" sx={{ color: '#D96468', fontWeight: 700 }}>#</Box>
                                <Box component="span" sx={{ fontFamily: 'monospace', color: '#E2DAE8' }}>
                                  {item.no_rekening}
                                </Box>
                              </Box>
                            )}

                            <Box component="span" sx={{ color: '#8E8699' }}>
                              {formatDate(item.created_at)}
                            </Box>
                          </Box>

                          {/* Proof uploaded note */}
                          {isCompleted && item.bukti_reimburse && (
                            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6, mt: 0.65 }}>
                              <CheckOutlinedIcon sx={{ fontSize: 14, color: '#34D399' }} aria-hidden="true" />
                              <Typography sx={{ color: '#8E8699', fontSize: '0.76rem' }}>
                                Bukti reimburse telah diupload{' '}
                                <Link
                                  component="button"
                                  type="button"
                                  onClick={() => setPreviewModal({
                                    title: `Bukti Transfer Reimburse - ${item.driver?.username || 'Driver'}`,
                                    src: item.bukti_reimburse,
                                  })}
                                  underline="always"
                                  sx={{
                                    color: '#DF6D70',
                                    fontSize: '0.76rem',
                                    fontWeight: 650,
                                    verticalAlign: 'baseline',
                                    '&:hover': { color: '#FF9094' },
                                  }}
                                >
                                  Lihat
                                </Link>
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      </Box>

                      {/* Right actions */}
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: { xs: 'row', sm: 'column' },
                          alignItems: { xs: 'center', sm: 'flex-end' },
                          justifyContent: 'space-between',
                          gap: 1,
                          flexShrink: 0,
                        }}
                      >
                        <Button
                          size="small"
                          disabled={!item.gambar}
                          onClick={() => setPreviewModal({
                            title: `Bukti Resi Bensin - ${item.driver?.username || 'Driver'}`,
                            src: item.gambar,
                          })}
                          startIcon={<VisibilityOutlinedIcon sx={{ fontSize: '0.92rem !important' }} />}
                          sx={{
                            px: 1.5,
                            py: 0.35,
                            borderRadius: '999px',
                            border: '1px solid rgba(220, 75, 90, 0.25)',
                            bgcolor: 'rgba(65, 22, 38, 0.45)',
                            color: '#DF7A7F',
                            fontSize: '0.75rem',
                            fontWeight: 650,
                            textTransform: 'none',
                            '&:hover': {
                              bgcolor: 'rgba(95, 30, 50, 0.6)',
                              borderColor: 'rgba(235, 92, 108, 0.45)',
                            },
                            '&.Mui-disabled': {
                              color: '#6E6678',
                              borderColor: 'rgba(255,255,255,0.08)',
                            },
                          }}
                        >
                          Lihat Bill
                        </Button>

                        {item.status === 'Pending' && (
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => openReimburseModal(item)}
                            startIcon={<CheckCircleIcon sx={{ fontSize: '0.95rem !important' }} />}
                            sx={{
                              px: 1.9,
                              py: 0.55,
                              borderRadius: '10px',
                              textTransform: 'none',
                              fontWeight: 700,
                              fontSize: '0.8rem',
                              background: 'linear-gradient(100deg, #EC5E63, #DC4550)',
                              boxShadow: '0 8px 18px rgba(220, 69, 80, 0.26)',
                              '&:hover': {
                                background: 'linear-gradient(100deg, #DD4E53, #CB3742)',
                              },
                            }}
                          >
                            Reimburse
                          </Button>
                        )}

                        {isCompleted && (
                          <Box
                            sx={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 0.5,
                              px: 1.65,
                              py: 0.45,
                              borderRadius: '10px',
                              border: '1px solid rgba(52, 211, 153, 0.26)',
                              bgcolor: 'rgba(16, 185, 129, 0.1)',
                              color: '#34D399',
                              fontSize: '0.78rem',
                              fontWeight: 700,
                            }}
                          >
                            <CheckOutlinedIcon sx={{ fontSize: 15 }} />
                            Selesai
                          </Box>
                        )}

                        {isCancelled && (
                          <Box
                            sx={{
                              px: 1.65,
                              py: 0.45,
                              borderRadius: '10px',
                              border: '1px solid rgba(148, 163, 184, 0.2)',
                              bgcolor: 'rgba(148, 163, 184, 0.06)',
                              color: '#94A3B8',
                              fontSize: '0.78rem',
                              fontWeight: 600,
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
                  Menampilkan {rangeStart}-{rangeEnd} dari {filteredReceipts.length} data
                </Typography>

                <Box
                  role="navigation"
                  aria-label="Pagination reimburse bensin"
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

        {/* Image preview modal (Bill or Transfer Proof) */}
        <Dialog
          open={Boolean(previewModal)}
          onClose={() => setPreviewModal(null)}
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
              {previewModal?.title}
            </Typography>
            <IconButton onClick={() => setPreviewModal(null)} aria-label="Tutup pratinjau" size="small" sx={{ color: '#9D95A6' }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            {previewModal && (
              <Box
                component="img"
                src={previewModal.src}
                alt={previewModal.title}
                sx={{ width: '100%', maxHeight: '72vh', objectFit: 'contain', borderRadius: '8px' }}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Mandatory Transfer Proof Upload Dialog */}
        <Dialog
          open={Boolean(reimburseTarget)}
          onClose={closeReimburseModal}
          maxWidth="xs"
          fullWidth
          aria-labelledby="reimburse-dialog-title"
          PaperProps={{
            sx: {
              background: '#161122',
              border: '1px solid rgba(255,110,137,0.2)',
              borderRadius: '18px',
              color: '#F8F3FA',
            },
          }}
        >
          <DialogTitle id="reimburse-dialog-title" sx={{ fontWeight: 800, color: '#F8F3FA', pb: 1 }}>
            Upload Bukti Reimburse
          </DialogTitle>
          <DialogContent sx={{ display: 'grid', gap: 2 }}>
            {reimburseTarget && (
              <Box
                sx={{
                  p: 1.75,
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 110, 137, 0.16)',
                  bgcolor: 'rgba(255, 255, 255, 0.03)',
                  display: 'grid',
                  gap: 0.6,
                }}
              >
                <Typography sx={{ color: '#9D95A6', fontSize: '0.8rem' }}>
                  Driver: <strong style={{ color: '#F8F3FA' }}>{reimburseTarget.driver?.username || 'N/A'}</strong>
                </Typography>
                <Typography sx={{ color: '#9D95A6', fontSize: '0.8rem' }}>
                  Nominal Transfer:{' '}
                  <strong style={{ color: '#34D399' }}>{fmt(reimburseTarget.nominal)}</strong>
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                  <Typography sx={{ color: '#9D95A6', fontSize: '0.8rem' }}>
                    Tujuan:{' '}
                    <strong style={{ color: '#F8F3FA' }}>
                      {reimburseTarget.bank || 'Bank belum diisi'}
                      {reimburseTarget.no_rekening ? ` • ${reimburseTarget.no_rekening}` : ''}
                    </strong>
                  </Typography>
                  {reimburseTarget.no_rekening && (
                    <Tooltip title="Salin nomor rekening">
                      <IconButton
                        size="small"
                        onClick={() => handleCopyAccount(reimburseTarget.no_rekening)}
                        aria-label="Salin nomor rekening"
                        sx={{ color: '#DF6D70' }}
                      >
                        <ContentCopyIcon sx={{ fontSize: 15 }} />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </Box>
            )}

            <Box>
              <Typography sx={{ color: '#E2DAE8', fontSize: '0.82rem', fontWeight: 700, mb: 1 }}>
                Bukti Transfer <Box component="span" sx={{ color: '#EF4444' }}>*</Box>
              </Typography>
              <Box
                component="label"
                htmlFor="reimburse-proof-upload"
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 150,
                  p: 2,
                  borderRadius: '12px',
                  border: proofError
                    ? '2px dashed #EF4444'
                    : '2px dashed rgba(255, 110, 137, 0.28)',
                  bgcolor: proofPreview ? 'transparent' : 'rgba(255, 255, 255, 0.02)',
                  cursor: 'pointer',
                  transition: 'border-color 180ms ease',
                  '&:hover': {
                    borderColor: proofError ? '#EF4444' : 'rgba(235, 92, 108, 0.6)',
                  },
                }}
              >
                {proofPreview ? (
                  <Box
                    component="img"
                    src={proofPreview}
                    alt="Preview bukti transfer"
                    sx={{ maxHeight: 190, maxWidth: '100%', objectFit: 'contain', borderRadius: '8px' }}
                  />
                ) : (
                  <>
                    <CloudUploadOutlinedIcon
                      sx={{ fontSize: 34, color: proofError ? '#F87171' : '#DF6D70', mb: 1 }}
                      aria-hidden="true"
                    />
                    <Typography sx={{ color: '#CFC6D8', fontSize: '0.82rem', textAlign: 'center', fontWeight: 600 }}>
                      Klik untuk upload bukti transfer
                    </Typography>
                    <Typography sx={{ color: '#8E8699', fontSize: '0.74rem', mt: 0.35 }}>
                      Wajib JPEG, PNG, atau WebP (maks. 1 MB)
                    </Typography>
                  </>
                )}
                <input
                  id="reimburse-proof-upload"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  hidden
                  onChange={handleProofChange}
                  aria-label="Upload bukti transfer reimburse"
                />
              </Box>
              {proofError && (
                <Typography role="alert" sx={{ color: '#F87171', fontSize: '0.78rem', mt: 0.75 }}>
                  {proofError}
                </Typography>
              )}
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
            <Button
              onClick={closeReimburseModal}
              disabled={submitting}
              sx={{ color: '#9D95A6', textTransform: 'none' }}
            >
              Batal
            </Button>
            <Button
              variant="contained"
              onClick={handleSubmitReimburse}
              disabled={submitting}
              sx={{
                px: 2.25,
                borderRadius: '10px',
                textTransform: 'none',
                fontWeight: 700,
                background: 'linear-gradient(100deg, #EC5E63, #DC4550)',
                '&:hover': { background: 'linear-gradient(100deg, #DD4E53, #CB3742)' },
              }}
            >
              {submitting ? 'Mengirim...' : 'Kirim & Selesaikan'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AppLayout>
  );
}

