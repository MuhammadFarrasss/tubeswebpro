import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, InputAdornment, TextField, Typography } from '@mui/material';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import SearchIcon from '@mui/icons-material/Search';
import { toast } from 'react-toastify';
import AppLayout from '../../components/AppLayout';
import AdminTopBar from '../../components/AdminTopBar';
import { ErrorState, LoadingSkeleton } from '../../components/StateComponents';
import { kerusakanService, userService } from '../../services/api';
import { getPageNumbers } from '../../utils/pagination';
import RepairCard from './pengajuan-perbaikan/RepairCard';
import AssignMechanicDialog from './pengajuan-perbaikan/AssignMechanicDialog';
import RepairPagination from './pengajuan-perbaikan/RepairPagination';
import { filterRepairItems } from './pengajuan-perbaikan/repairHelpers';

const ITEMS_PER_PAGE = 3;

export default function AdminPengajuanPerbaikan() {
  const [repairs, setRepairs] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState({});
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalItem, setModalItem] = useState(null);
  const [selectedMechanic, setSelectedMechanic] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [mechanicError, setMechanicError] = useState('');

  const fetchData = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
      setError('');
    }
    try {
      const [repairResponse, mechanicResponse] = await Promise.all([
        kerusakanService.getAll(),
        userService.getAll({ role: 'Mekanik' }),
      ]);
      setRepairs(Array.isArray(repairResponse.data) ? repairResponse.data : []);
      setMechanics(Array.isArray(mechanicResponse.data) ? mechanicResponse.data : []);
    } catch (loadError) {
      setError(loadError.message || 'Gagal memuat data pengajuan');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => { void fetchData(); }, 0);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const pendingItems = useMemo(
    () => repairs.filter((item) => item.status === 'Pending' && !item.is_accept),
    [repairs],
  );
  const repairItems = useMemo(
    () => repairs.filter((item) => item.status !== 'Pending' && item.status !== 'Cancelled'),
    [repairs],
  );
  const filteredRepairs = useMemo(
    () => filterRepairItems(repairItems, search),
    [repairItems, search],
  );

  const totalPages = Math.max(1, Math.ceil(filteredRepairs.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedRepairs = filteredRepairs.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const rangeStart = filteredRepairs.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + ITEMS_PER_PAGE, filteredRepairs.length);
  const pageNumbers = getPageNumbers(safePage, totalPages);

  const toggle = (id) => setExpanded((current) => ({ ...current, [id]: !current[id] }));

  const openApprove = (item) => {
    setModalItem(item);
    setSelectedMechanic('');
    setMechanicError('');
  };

  const handleApprove = async () => {
    if (!selectedMechanic) {
      setMechanicError('Pilih mekanik terlebih dahulu');
      return;
    }
    setSubmitting(true);
    try {
      await kerusakanService.approve(modalItem.id, Number(selectedMechanic));
      toast.success('Pengajuan berhasil di-approve!');
      setModalItem(null);
      await fetchData();
    } catch (approveError) {
      toast.error(approveError.message || 'Terjadi kesalahan');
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
      <Box component="main" aria-label="Pengajuan Perbaikan" sx={{ minHeight: '100vh', background: 'radial-gradient(ellipse at 100% 0%, rgba(119,17,48,0.34), transparent 34%), #0B0612' }}>
        <AdminTopBar activePath="/admin/pengajuan-perbaikan" />
        <Box sx={{ maxWidth: 1180, mx: 'auto', px: { xs: 1.5, sm: 2 }, pt: 1.5, pb: 6 }}>
          <Hero />

          <Box component="section" aria-label="Pengajuan perbaikan masuk" sx={{ mt: 2.75 }}>
            {loading && <LoadingSkeleton rows={2} height={100} />}
            {error && <ErrorState message={error} onRetry={fetchData} />}
            {!loading && !error && pendingItems.length === 0 && <EmptyPending />}
            {!loading && !error && pendingItems.length > 0 && (
              <Box component="ul" aria-label="Daftar pengajuan menunggu persetujuan" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.75 }}>
                {pendingItems.map((item) => (
                  <RepairCard key={item.id} item={item} expanded={Boolean(expanded[item.id])} onToggle={toggle} onApprove={openApprove} showApprove />
                ))}
              </Box>
            )}
          </Box>

          <Box sx={{ mt: 5.5, mb: 4.5, borderTop: '1px solid rgba(255,255,255,0.06)' }} />

          <Box component="section" aria-label="Sedang Diperbaiki">
            <Typography component="h2" sx={{ color: '#F8F3FA', fontSize: { xs: '1.35rem', sm: '1.55rem' }, fontWeight: 800 }}>Sedang Diperbaiki</Typography>
            <Typography sx={{ color: '#8E8799', fontSize: '0.88rem', mt: 0.45 }}>Daftar kendaraan yang sedang dalam proses perbaikan</Typography>
            <TextField
              fullWidth
              placeholder="Cari kendaraan (merek, plat nomor, driver, mekanik)..."
              value={search}
              onChange={handleSearchChange}
              aria-label="Cari kendaraan sedang diperbaiki"
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: '#7D7586' }} /></InputAdornment> }}
              sx={{ mt: 2.5, mb: 2.5 }}
            />

            {loading && <LoadingSkeleton rows={3} height={96} />}
            {!loading && !error && filteredRepairs.length === 0 && (
              <Box sx={{ py: 5, px: 3, borderRadius: '12px', border: '1px solid rgba(215,72,92,0.16)', textAlign: 'center' }}>
                <Typography sx={{ color: '#9D95A6' }}>{search.trim() ? 'Tidak ada kendaraan yang sesuai dengan pencarian' : 'Belum ada kendaraan dalam proses perbaikan'}</Typography>
              </Box>
            )}
            {!loading && !error && paginatedRepairs.length > 0 && (
              <>
                <Box component="ul" aria-label="Daftar kendaraan sedang diperbaiki" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.85 }}>
                  {paginatedRepairs.map((item) => (
                    <RepairCard key={item.id} item={item} expanded={Boolean(expanded[item.id])} onToggle={toggle} onApprove={openApprove} />
                  ))}
                </Box>
                <RepairPagination page={safePage} totalPages={totalPages} rangeStart={rangeStart} rangeEnd={rangeEnd} totalItems={filteredRepairs.length} pageNumbers={pageNumbers} onPageChange={setPage} />
              </>
            )}
          </Box>
        </Box>

        <AssignMechanicDialog
          item={modalItem}
          mechanics={mechanics}
          selectedMechanic={selectedMechanic}
          mechanicError={mechanicError}
          submitting={submitting}
          onSelect={(value) => { setSelectedMechanic(value); setMechanicError(''); }}
          onClose={() => setModalItem(null)}
          onSubmit={handleApprove}
        />
      </Box>
    </AppLayout>
  );
}

function Hero() {
  return (
    <Box sx={{ minHeight: 192, px: { xs: 2.25, sm: 3.5 }, py: { xs: 2.75, sm: 3.25 }, display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid rgba(255,110,137,0.16)', borderRadius: '18px', background: 'linear-gradient(118deg,rgba(28,20,36,0.98),rgba(44,23,36,0.96))' }}>
      <Typography sx={{ mb: 2, color: '#E78A92', fontSize: '0.78rem', fontWeight: 700 }}>● Active</Typography>
      <Typography component="h1" sx={{ color: '#F8F3FA', fontSize: { xs: '2.15rem', sm: '3.25rem' }, fontWeight: 900, lineHeight: 1.08 }}>
        Pengajuan <Box component="span" sx={{ color: '#EE5258' }}>Perbaikan</Box>
      </Typography>
      <Typography sx={{ mt: 1, color: '#9B94A4' }}>Kelola semua pengajuan perbaikan yang masuk</Typography>
    </Box>
  );
}

function EmptyPending() {
  return (
    <Box sx={{ minHeight: 170, borderRadius: '14px', border: '1px solid rgba(190,62,78,0.24)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <DescriptionOutlinedIcon sx={{ fontSize: 44, color: '#D95356', mb: 1.5 }} />
      <Typography sx={{ color: '#9F97A7' }}>Belum ada pengajuan perbaikan</Typography>
    </Box>
  );
}
