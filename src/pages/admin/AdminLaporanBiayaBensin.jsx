import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Button, IconButton, InputAdornment, TextField, Typography } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import LocalGasStationOutlinedIcon from '@mui/icons-material/LocalGasStationOutlined';
import SearchIcon from '@mui/icons-material/Search';
import { toast } from 'react-toastify';
import AppLayout from '../../components/AppLayout';
import AdminTopBar from '../../components/AdminTopBar';
import { ErrorState, LoadingSkeleton } from '../../components/StateComponents';
import { bensinService } from '../../services/api';
import { getPageNumbers } from '../../utils/pagination';
import FuelReceiptCard from './laporan-biaya-bensin/FuelReceiptCard';
import { FuelImagePreview, ReimburseDialog } from './laporan-biaya-bensin/FuelDialogs';
import { ACCEPTED_IMAGE_TYPES, filterFuelReceipts, MAX_IMAGE_SIZE, readImageAsDataUrl } from './laporan-biaya-bensin/fuelHelpers';

const ITEMS_PER_PAGE = 5;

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

  const fetchData = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
      setError('');
    }
    try {
      const response = await bensinService.getAll();
      setReceipts(Array.isArray(response.data) ? response.data : []);
    } catch (loadError) {
      setError(loadError.message || 'Gagal memuat laporan biaya bensin');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => { void fetchData(); }, 0);
    return () => clearTimeout(timer);
  }, [fetchData]);
  useEffect(() => () => {
    if (proofPreview) URL.revokeObjectURL(proofPreview);
  }, [proofPreview]);

  const filteredReceipts = useMemo(() => filterFuelReceipts(receipts, search), [receipts, search]);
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
    } catch (submitError) {
      toast.error(submitError.message || 'Gagal memproses reimburse');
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

  return (
    <AppLayout hideNavigation>
      <Box component="main" aria-label="Laporan Biaya Bensin" sx={{ minHeight: '100vh', background: 'radial-gradient(ellipse at 100% 0%,rgba(119,17,48,0.34),transparent 34%),#0B0612' }}>
        <AdminTopBar activePath="/admin/laporan-biaya-bensin" />
        <Box sx={{ maxWidth: 1180, mx: 'auto', px: { xs: 1.5, sm: 2 }, pt: 1.5, pb: 6 }}>
          <Hero />
          <TextField
            fullWidth
            placeholder="Cari berdasarkan nama driver, bank, atau nomor rekening..."
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); }}
            aria-label="Cari pengajuan reimburse bensin"
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: '#7D7586' }} /></InputAdornment> }}
            sx={{ mt: 3, mb: 3 }}
          />
          {loading && <LoadingSkeleton rows={5} height={92} />}
          {error && <ErrorState message={error} onRetry={fetchData} />}
          {!loading && !error && filteredReceipts.length === 0 && <EmptyState searched={Boolean(search.trim())} />}
          {!loading && !error && paginatedReceipts.length > 0 && (
            <>
              <Box component="ul" aria-label="Daftar pengajuan reimburse bensin" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.85 }}>
                {paginatedReceipts.map((item) => (
                  <FuelReceiptCard
                    key={item.id}
                    item={item}
                    onPreview={(title, src) => setPreviewModal({ title, src })}
                    onReimburse={openReimburseModal}
                  />
                ))}
              </Box>
              <Pagination page={safePage} totalPages={totalPages} rangeStart={rangeStart} rangeEnd={rangeEnd} totalItems={filteredReceipts.length} pageNumbers={pageNumbers} onPageChange={setPage} />
            </>
          )}
        </Box>
        <FuelImagePreview preview={previewModal} onClose={() => setPreviewModal(null)} />
        <ReimburseDialog target={reimburseTarget} proofPreview={proofPreview} proofError={proofError} submitting={submitting} onProofChange={handleProofChange} onCopy={handleCopyAccount} onClose={closeReimburseModal} onSubmit={handleSubmitReimburse} />
      </Box>
    </AppLayout>
  );
}

function Hero() {
  return (
    <Box sx={{ minHeight: 192, px: { xs: 2.25, sm: 3.5 }, py: { xs: 2.75, sm: 3.25 }, display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid rgba(255,110,137,0.16)', borderRadius: '18px', background: 'linear-gradient(118deg,rgba(28,20,36,0.98),rgba(44,23,36,0.96))' }}>
      <Typography sx={{ mb: 2, color: '#E78A92', fontSize: '0.78rem', fontWeight: 700 }}>● Active</Typography>
      <Typography component="h1" sx={{ color: '#F8F3FA', fontSize: { xs: '2.15rem', sm: '3.25rem' }, fontWeight: 900 }}>Laporan <Box component="span" sx={{ color: '#EE5258' }}>Biaya Bensin</Box></Typography>
      <Typography sx={{ mt: 1, color: '#9B94A4' }}>Kelola dan pantau pengajuan reimburse bensin driver</Typography>
    </Box>
  );
}

function EmptyState({ searched }) {
  return (
    <Box sx={{ minHeight: 180, borderRadius: '14px', border: '1px solid rgba(190,62,78,0.24)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <LocalGasStationOutlinedIcon sx={{ fontSize: 44, color: '#D95356', mb: 1.5 }} />
      <Typography sx={{ color: '#9F97A7' }}>{searched ? 'Tidak ada pengajuan reimburse yang sesuai pencarian' : 'Belum ada pengajuan reimburse bensin'}</Typography>
    </Box>
  );
}

function Pagination({ page, totalPages, rangeStart, rangeEnd, totalItems, pageNumbers, onPageChange }) {
  return (
    <Box sx={{ mt: 3.5, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
      <Typography sx={{ color: '#9B93A4', fontSize: '0.84rem' }}>Menampilkan {rangeStart}-{rangeEnd} dari {totalItems} data</Typography>
      <Box role="navigation" aria-label="Pagination reimburse bensin" sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
        <IconButton size="small" disabled={page <= 1} onClick={() => onPageChange(page - 1)} aria-label="Halaman sebelumnya"><ChevronLeftIcon /></IconButton>
        {pageNumbers.map((number) => typeof number === 'string'
          ? <Typography key={number} sx={{ px: 0.5, color: '#7D7586' }}>...</Typography>
          : <Button key={number} onClick={() => onPageChange(number)} aria-current={number === page ? 'page' : undefined} sx={{ minWidth: 34, width: 34, height: 34, p: 0, color: number === page ? '#fff' : '#9B93A4', background: number === page ? 'linear-gradient(135deg,#DC4C4E,#C93A44)' : 'transparent' }}>{number}</Button>)}
        <IconButton size="small" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} aria-label="Halaman berikutnya"><ChevronRightIcon /></IconButton>
      </Box>
    </Box>
  );
}
