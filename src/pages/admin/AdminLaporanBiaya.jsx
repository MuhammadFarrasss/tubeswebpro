import React, { useMemo, useState } from 'react';
import { Box, InputAdornment, TextField, Typography } from '@mui/material';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import SearchIcon from '@mui/icons-material/Search';
import AppLayout from '../../components/AppLayout';
import AdminTopBar from '../../components/AdminTopBar';
import { LoadingSkeleton, ErrorState } from '../../components/StateComponents';
import useAsyncList from '../../hooks/useAsyncList';
import { billService } from '../../services/api';
import BillReportCard from './laporan-biaya/BillReportCard';
import BillImagePreview from './laporan-biaya/BillImagePreview';
import { filterBillGroups, groupBillsByRepair } from './laporan-biaya/billHelpers';

export default function AdminLaporanBiaya() {
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState({});
  const [previewImage, setPreviewImage] = useState(null);
  const { items: bills, loading, error, reload } = useAsyncList(
    () => billService.getAll(),
    'Gagal memuat laporan biaya',
  );

  const filteredGroups = useMemo(() => {
    const groups = groupBillsByRepair(bills);
    return filterBillGroups(groups, search);
  }, [bills, search]);

  const toggle = (key) => setExpanded((current) => ({ ...current, [key]: !current[key] }));

  return (
    <AppLayout hideNavigation>
      <Box component="main" aria-label="Laporan Biaya Servis" sx={{ minHeight: '100vh', background: 'radial-gradient(ellipse at 100% 0%, rgba(119,17,48,0.34), transparent 34%), #0B0612' }}>
        <AdminTopBar activePath="/admin/laporan-biaya" />
        <Box sx={{ maxWidth: 1180, mx: 'auto', px: { xs: 1.5, sm: 2 }, pt: 1.5, pb: 6 }}>
          <Hero />
          <SearchField value={search} onChange={setSearch} />

          {loading && <LoadingSkeleton rows={4} height={98} />}
          {error && <ErrorState message={error} onRetry={reload} />}
          {!loading && !error && filteredGroups.length === 0 && (
            <EmptyState searched={Boolean(search.trim())} />
          )}

          {!loading && !error && filteredGroups.length > 0 && (
            <Box component="ul" aria-label="Daftar laporan biaya servis" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 2 }}>
              {filteredGroups.map((group) => (
                <BillReportCard
                  key={group.key}
                  group={group}
                  expanded={Boolean(expanded[group.key])}
                  onToggle={() => toggle(group.key)}
                  onPreview={setPreviewImage}
                />
              ))}
            </Box>
          )}
        </Box>
        <BillImagePreview image={previewImage} onClose={() => setPreviewImage(null)} />
      </Box>
    </AppLayout>
  );
}

function Hero() {
  return (
    <Box sx={{
      minHeight: 192,
      px: { xs: 2.25, sm: 3.5 },
      py: { xs: 2.75, sm: 3.25 },
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      border: '1px solid rgba(255,110,137,0.16)',
      borderRadius: '18px',
      background: 'linear-gradient(118deg, rgba(28,20,36,0.98), rgba(44,23,36,0.96))',
    }}>
      <Typography sx={{ mb: 2, color: '#E78A92', fontSize: '0.78rem', fontWeight: 700 }}>
        <Box component="span" sx={{ color: '#20D890', mr: 0.75 }}>●</Box>Active
      </Typography>
      <Typography component="h1" sx={{ color: '#F8F3FA', fontSize: { xs: '2.15rem', sm: '3.25rem' }, fontWeight: 900, lineHeight: 1.08 }}>
        Laporan <Box component="span" sx={{ color: '#EE5258' }}>Biaya</Box>
      </Typography>
      <Typography sx={{ mt: 1, color: '#9B94A4' }}>Lihat dan kelola laporan biaya operasional</Typography>
    </Box>
  );
}

function SearchField({ value, onChange }) {
  return (
    <TextField
      fullWidth
      placeholder="Cari laporan (merek, plat nomor, driver, mekanik, total biaya)..."
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label="Cari laporan biaya servis"
      InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: '#7D7586' }} /></InputAdornment> }}
      sx={{ mt: 3, mb: 3, '& input': { color: '#EDE7F2' } }}
    />
  );
}

function EmptyState({ searched }) {
  return (
    <Box sx={{ minHeight: 180, borderRadius: '14px', border: '1px solid rgba(190, 62, 78, 0.24)', display: 'grid', placeItems: 'center', textAlign: 'center' }}>
      <Box>
        <ReceiptLongOutlinedIcon sx={{ fontSize: 44, color: '#D95356', mb: 1.5 }} />
        <Typography sx={{ color: '#9F97A7' }}>
          {searched ? 'Tidak ada laporan biaya yang sesuai pencarian' : 'Belum ada laporan biaya servis'}
        </Typography>
      </Box>
    </Box>
  );
}
