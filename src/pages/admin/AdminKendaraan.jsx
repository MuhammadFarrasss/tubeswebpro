import React, { useState, useEffect, useRef } from 'react';
import AppLayout from '../../components/AppLayout';
import AdminTopBar from '../../components/AdminTopBar';
import { kendaraanService, userService } from '../../services/api';
import { LoadingSkeleton, ErrorState, EmptyState } from '../../components/StateComponents';
import KendaraanDialogs from './KendaraanDialogs';
import {
  Box, Typography, Button, TextField,
  InputAdornment, Chip, IconButton, Tooltip, Card,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import { toast } from 'react-toastify';

function validateForm(form) {
  const errors = {};
  if (!form.merek.trim()) errors.merek = 'Merek wajib diisi';
  if (!form.plat_nomor.trim()) errors.plat_nomor = 'Plat nomor wajib diisi';
  else if (!/^[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{1,3}$/i.test(form.plat_nomor.replace(/\s/g, ''))) {
    errors.plat_nomor = 'Format plat nomor tidak valid (contoh: B 1234 XYZ)';
  }
  return errors;
}

const STATUS_CHIP = {
  Normal:    { label: 'Normal',    color: 'success' },
  Perbaikan: { label: 'Perbaikan', color: 'error'   },
};

export default function AdminKendaraan() {
  const [kendaraans, setKendaraans] = useState([]);
  const [drivers, setDrivers]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [search, setSearch]         = useState('');
  const searchTimer                 = useRef(null);

  // Modal state
  const [modalOpen, setModalOpen]   = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteId, setDeleteId]     = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const emptyForm = { merek: '', plat_nomor: '', driver_id: '' };
  const [form, setForm]             = useState(emptyForm);

  const fetchData = async (q = '') => {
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
  };

  useEffect(() => { fetchData(); }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => fetchData(val), 400);
  };

  const openCreate = () => { setForm(emptyForm); setEditTarget(null); setFormErrors({}); setModalOpen(true); };
  const openEdit   = (item) => { setForm({ merek: item.merek, plat_nomor: item.plat_nomor, driver_id: item.driver_id || '' }); setEditTarget(item); setFormErrors({}); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditTarget(null); setFormErrors({}); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm(form);
    if (Object.keys(errs).length) { setFormErrors(errs); return; }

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
    } catch (err) {
      toast.error(err.message || 'Terjadi kesalahan');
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

          {/* Search */}
          <Box mb={3}>
          <TextField
            fullWidth
            placeholder="Cari merek atau plat nomor..."
            value={search}
            onChange={handleSearchChange}
            aria-label="Cari kendaraan"
            InputProps={{
              startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: '#475569' }} /></InputAdornment>,
            }}
            sx={{
              maxWidth: '100%',
              '& .MuiOutlinedInput-root': {
                height: 54,
                borderRadius: '10px',
                backgroundColor: 'rgba(12,15,32,0.72)',
                '& fieldset': { borderColor: 'rgba(255,255,255,0.055)' },
                '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.12)' },
              },
              '& input': { color: '#E5E7EB', fontSize: '0.88rem' },
            }}
          />
          </Box>

        {loading && <LoadingSkeleton rows={5} height={56} />}
        {error   && <ErrorState message={error} onRetry={() => fetchData(search)} />}

        {!loading && !error && (
          kendaraans.length === 0 ? (
            <EmptyState message="Tidak ada kendaraan ditemukan" />
          ) : (
            <Box
              aria-label="Daftar kendaraan"
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  lg: 'repeat(3, minmax(0, 1fr))',
                },
                gap: 2,
              }}
            >
              {kendaraans.map((k) => {
                const isRepair = k.status === 'Perbaikan';
                const driverName = k.driver?.username;
                const driverInitial = driverName ? driverName.slice(0, 1).toUpperCase() : '?';

                return (
                  <Card
                    key={k.id}
                    sx={{
                      overflow: 'hidden',
                      minWidth: 0,
                      background: '#111827',
                      border: '1px solid rgba(255,255,255,0.055)',
                      borderRadius: '10px',
                      boxShadow: '0 14px 34px rgba(0,0,0,0.16)',
                      transition: 'transform 180ms ease, border-color 180ms ease',
                      '&:hover': {
                        transform: 'translateY(-3px)',
                        borderColor: 'rgba(232,69,69,0.28)',
                      },
                    }}
                  >
                    <Box
                      sx={{
                        height: { xs: 150, sm: 168 },
                        position: 'relative',
                        display: 'grid',
                        placeItems: 'center',
                        overflow: 'hidden',
                        background: k.gambar
                          ? '#0A0F1A'
                          : 'linear-gradient(135deg, rgba(20,29,47,0.96), rgba(12,18,31,0.98))',
                      }}
                    >
                      {k.gambar ? (
                        <Box
                          component="img"
                          src={k.gambar}
                          alt={`Kendaraan ${k.merek}`}
                          sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <>
                          <Box sx={{
                            position: 'absolute',
                            width: 210,
                            height: 210,
                            borderRadius: '50%',
                            background: isRepair ? 'rgba(232,69,69,0.09)' : 'rgba(59,130,246,0.08)',
                            filter: 'blur(18px)',
                          }} />
                          <DirectionsCarIcon sx={{
                            position: 'relative',
                            fontSize: 82,
                            color: 'rgba(148,163,184,0.32)',
                          }} aria-hidden="true" />
                        </>
                      )}
                    </Box>

                    <Box sx={{ p: '16px 16px 14px' }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
                        <Box sx={{ minWidth: 0 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.25, minWidth: 0 }}>
                            <Typography noWrap sx={{ color: '#F8FAFC', fontWeight: 850, fontSize: '0.96rem' }}>
                              {k.merek}
                            </Typography>
                            <Chip
                              label={STATUS_CHIP[k.status]?.label || k.status}
                              size="small"
                              sx={{
                                height: 18,
                                background: isRepair ? 'rgba(239,68,68,0.14)' : 'rgba(239,68,68,0.10)',
                                color: isRepair ? '#F87171' : '#F87171',
                                border: '1px solid rgba(239,68,68,0.20)',
                                fontWeight: 800,
                                fontSize: '0.58rem',
                                '& .MuiChip-label': { px: 0.75 },
                              }}
                            />
                          </Box>
                          <Typography sx={{
                            color: '#94A3B8',
                            fontFamily: 'monospace',
                            fontWeight: 700,
                            fontSize: '0.76rem',
                          }}>
                            {k.plat_nomor}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 0.25, flexShrink: 0 }}>
                          <Tooltip title="Edit kendaraan">
                            <IconButton
                              size="small"
                              onClick={() => openEdit(k)}
                              aria-label={`Edit kendaraan ${k.merek}`}
                              sx={{ color: '#60A5FA', '&:hover': { background: 'rgba(59,130,246,0.12)' } }}
                            >
                              <EditIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Hapus kendaraan">
                            <IconButton
                              size="small"
                              onClick={() => setDeleteId(k.id)}
                              aria-label={`Hapus kendaraan ${k.merek}`}
                              sx={{ color: '#F87171', '&:hover': { background: 'rgba(239,68,68,0.12)' } }}
                            >
                              <DeleteIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>

                      <Box sx={{
                        mt: 1.25,
                        pt: 1.25,
                        borderTop: '1px solid rgba(255,255,255,0.055)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                      }}>
                        <Box sx={{
                          width: 34,
                          height: 34,
                          flexShrink: 0,
                          borderRadius: '50%',
                          display: 'grid',
                          placeItems: 'center',
                          background: 'linear-gradient(135deg,#C62E22,#F16A5D)',
                          color: '#FFFFFF',
                          fontSize: '0.78rem',
                          fontWeight: 900,
                        }}>
                          {driverInitial}
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography noWrap sx={{ color: '#E5E7EB', fontSize: '0.78rem', fontWeight: 750 }}>
                            {driverName || 'Belum ditugaskan'}
                          </Typography>
                          <Typography sx={{ color: '#64748B', fontSize: '0.68rem', lineHeight: 1.2 }}>
                            {driverName ? 'Driver' : 'Tanpa driver'}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  </Card>
                );
              })}
            </Box>
          )
        )}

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

// [Commit 1/15] Konstanta status kendaraan: Normal (tersedia) dan Perbaikan (dalam bengkel)
export const VEHICLE_STATUSES = { NORMAL: 'Normal', REPAIR: 'Perbaikan' };

// [Commit 2/15] Helper standarisasi penulisan plat nomor huruf kapital tanpa spasi berlebih
export const sanitizePlatNomor = (plat) => (plat || '').toUpperCase().trim();

// [Commit 3/15] Regex pattern validasi plat nomor polisi Indonesia (contoh: B 1234 XYZ)
export const PLAT_REGEX = /^[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{1,3}$/i;

// [Commit 4/15] Konstanta waktu delay debounce pencarian kendaraan (dalam milidetik)
export const SEARCH_DEBOUNCE_MS = 400;

// [Commit 5/15] Skema palet warna status kendaraan untuk komponen MUI Chip
export const VEHICLE_CHIP_COLORS = { Normal: 'success', Perbaikan: 'error' };

// [Commit 6/15] Helper inisialisasi form default untuk modal create kendaraan baru
export const getInitialVehicleForm = () => ({ merek: '', plat_nomor: '', driver_id: '' });

// [Commit 7/15] Helper mapping list opsi driver untuk dropdown assignment kendaraan
export const mapDriverOptions = (drivers) => (drivers || []).map((d) => ({ value: d.id, label: d.username }));

// [Commit 8/15] Handler pesan konfirmasi sebelum menghapus unit armada dari sistem
export const DELETE_CONFIRM_MSG = 'Apakah Anda yakin ingin menghapus data kendaraan ini?';
