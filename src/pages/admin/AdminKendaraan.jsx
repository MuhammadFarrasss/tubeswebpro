import React, { useCallback, useEffect, useRef, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import AdminTopBar from '../../components/AdminTopBar';
import { kendaraanService, userService } from '../../services/api';
import { Box, Typography, Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { toast } from 'react-toastify';
import KendaraanDialogs from './kendaraan/KendaraanDialogs';
import KendaraanTable from './kendaraan/KendaraanTable';
import KendaraanSearch from './kendaraan/KendaraanSearch';
import {
  SEARCH_DEBOUNCE_MS,
  getInitialVehicleForm,
  validateForm,
} from './kendaraan/kendaraanHelpers';

export default function AdminKendaraan() {
  const [kendaraans, setKendaraans] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const searchTimer = useRef(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [form, setForm] = useState(getInitialVehicleForm());

  const fetchData = useCallback(async (q = '') => {
    setLoading(true);
    setError('');
    try {
      const [k, d] = await Promise.all([
        kendaraanService.getAll({ search: q }),
        userService.getAll({ role: 'Driver' }),
      ]);
      setKendaraans(k.data);
      setDrivers(d.data);
    } catch {
      setError('Gagal memuat data kendaraan');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([
      kendaraanService.getAll({ search: '' }),
      userService.getAll({ role: 'Driver' }),
    ])
      .then(([kendaraanResponse, driverResponse]) => {
        if (active) {
          setKendaraans(kendaraanResponse.data);
          setDrivers(driverResponse.data);
        }
      })
      .catch(() => {
        if (active) setError('Gagal memuat data kendaraan');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => () => clearTimeout(searchTimer.current), []);

  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearch(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => fetchData(value), SEARCH_DEBOUNCE_MS);
  };

  const openCreate = () => {
    setForm(getInitialVehicleForm());
    setEditTarget(null);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setForm({
      merek: item.merek,
      plat_nomor: item.plat_nomor,
      driver_id: item.driver_id || '',
    });
    setEditTarget(item);
    setFormErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditTarget(null);
    setFormErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validateForm(form);
    if (Object.keys(errors).length) {
      setFormErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      if (editTarget) {
        await kendaraanService.update(editTarget.id, form);
        toast.success('Kendaraan berhasil diperbarui');
      } else {
        await kendaraanService.create(form);
        toast.success('Kendaraan berhasil ditambahkan');
      }
      closeModal();
      fetchData(search);
    } catch (submitError) {
      toast.error(submitError.message || 'Terjadi kesalahan');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await kendaraanService.remove(deleteId);
      toast.success('Kendaraan berhasil dihapus');
      setDeleteId(null);
      fetchData(search);
    } catch {
      toast.error('Gagal menghapus kendaraan');
    }
  };

  return (
    <AppLayout hideNavigation>
      <Box
        component="main"
        aria-label="Manajemen Kendaraan"
        sx={{
          minHeight: '100vh',
          background: 'radial-gradient(ellipse at 100% 0%, rgba(119,17,48,0.34), transparent 36%), radial-gradient(ellipse at 0% 100%, rgba(64,22,93,0.15), transparent 38%), #0B0612',
        }}
      >
        <AdminTopBar activePath="/admin/kendaraan" />

        <Box sx={{ maxWidth: 1180, mx: 'auto', px: { xs: 1.5, sm: 2 }, pb: 5 }}>
          <Box sx={{
            minHeight: 184,
            mt: 1,
            mb: 3,
            px: { xs: 2.25, sm: 3.5 },
            py: { xs: 2.5, sm: 3 },
            position: 'relative',
            overflow: 'hidden',
            border: '1px solid rgba(255,117,146,0.12)',
            borderRadius: '16px',
            background: 'radial-gradient(ellipse at 90% 20%, rgba(213,48,85,0.20), transparent 44%), linear-gradient(120deg, rgba(34,22,43,0.98), rgba(19,22,39,0.98))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}>
            <Box>
              <Box sx={{
                mb: 1.75,
                px: 1.15,
                py: 0.45,
                width: 'fit-content',
                border: '1px solid rgba(255,91,117,0.18)',
                borderRadius: '999px',
                background: 'rgba(142,28,64,0.10)',
                color: '#FF6B82',
                fontSize: '0.72rem',
                fontWeight: 700,
              }}>
                ● Active
              </Box>
              <Typography component="h1" sx={{ color: '#F7F1F8', fontSize: { xs: '2.15rem', sm: '2.65rem' }, lineHeight: 1, fontWeight: 900, letterSpacing: '-0.04em', mb: 1 }}>
                Kendaraan
              </Typography>
              <Typography sx={{ color: '#D16B84', fontSize: '0.95rem' }}>
                Kelola semua kendaraan yang ada di sistem
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={openCreate}
              aria-label="Tambah kendaraan baru"
              sx={{
                minHeight: 48,
                px: 2.5,
                borderRadius: '999px',
                background: 'linear-gradient(100deg,#C83268,#E64545)',
                boxShadow: '0 12px 28px rgba(212,55,91,0.26)',
                fontWeight: 800,
                flexShrink: 0,
                '&:hover': { background: 'linear-gradient(100deg,#AA2958,#D63A3A)' },
              }}
            >
              Tambah Kendaraan
            </Button>
          </Box>

          <KendaraanSearch search={search} onSearchChange={handleSearchChange} />

          <KendaraanTable
            kendaraan={kendaraans}
            loading={loading}
            error={error}
            onRetry={() => fetchData(search)}
            onEdit={openEdit}
            onDelete={setDeleteId}
          />

          <KendaraanDialogs
            modalOpen={modalOpen}
            editTarget={editTarget}
            form={form}
            setForm={setForm}
            formErrors={formErrors}
            submitting={submitting}
            drivers={drivers}
            onCloseModal={closeModal}
            onSubmit={handleSubmit}
            deleteId={deleteId}
            onCloseDelete={() => setDeleteId(null)}
            onDelete={handleDelete}
          />
        </Box>
      </Box>
    </AppLayout>
  );
}
