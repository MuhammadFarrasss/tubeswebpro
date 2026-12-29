// DriverBensin.jsx - Fitur Upload & Riwayat Struk Bahan Bakar (BBM)
// Tanggung jawab: Farras (feature/farras)
import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout';
import DriverShell from '../../components/DriverShell';
import { bensinService, kendaraanService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { LoadingSkeleton, ErrorState, EmptyState } from '../../components/StateComponents';
import {
  Box, Typography, Button, TextField, Card, CardContent, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions, InputAdornment, IconButton,
  FormControl, InputLabel, Select, MenuItem,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CancelIcon from '@mui/icons-material/Cancel';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import CloseIcon from '@mui/icons-material/Close';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { toast } from 'react-toastify';

const STATUS_COLORS = { Pending: 'warning', Diterima: 'success', Selesai: 'success', Cancelled: 'default' };
const STATUS_LABELS = { Pending: 'Menunggu', Diterima: 'Selesai', Selesai: 'Selesai', Cancelled: 'Dibatalkan' };
const BANK_OPTIONS = ['BCA', 'BRI', 'BNI', 'Mandiri', 'BSI', 'CIMB Niaga', 'GOPAY', 'OVO', 'DANA', 'ShopeePay', 'Lainnya'];

const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
const MAX_IMAGE_SIZE = 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function validate(form) {
  const errors = {};
  if (!form.nominal || Number(form.nominal) < 10000) errors.nominal = 'Nominal minimum Rp 10.000';
  else if (Number(form.nominal) > 5000000) errors.nominal = 'Maksimum Rp 5.000.000 per pengisian';
  if (!form.gambar) errors.gambar = 'Bukti resi bensin wajib diunggah';
  return errors;
}

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Gagal membaca foto struk'));
    reader.readAsDataURL(file);
  });
}

const INITIAL_FORM = { nominal: '', bank: '', no_rekening: '', gambar: null };

export default function DriverBensin() {
  const { user } = useAuth();
  const [struks, setStruks] = useState([]);
  const [kendaraan, setKendaraan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [form, setForm] = useState(INITIAL_FORM);
  const [preview, setPreview] = useState(null);
  const [viewImage, setViewImage] = useState(null);
  const [cancelingId, setCancelingId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const [b, k] = await Promise.all([
          bensinService.getAll({ driver_id: user.id }),
          kendaraanService.getAll(),
        ]);
        if (!active) return;
        setStruks(b.data);
        setKendaraan(k.data.find((item) => Number(item.driver_id) === Number(user.id)) || null);
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat data struk bensin');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadData();
    return () => { active = false; };
  }, [user.id, refreshKey]);

  const retryFetch = () => {
    setError('');
    setLoading(true);
    setRefreshKey((current) => current + 1);
  };

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setForm((current) => ({ ...current, gambar: null }));
      setPreview(null);
      setFormErrors((current) => ({ ...current, gambar: 'Gunakan gambar JPEG, PNG, atau WebP' }));
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setForm((current) => ({ ...current, gambar: null }));
      setPreview(null);
      setFormErrors((current) => ({ ...current, gambar: 'Ukuran foto maksimum 1 MB' }));
      return;
    }
    setForm((p) => ({ ...p, gambar: file }));
    setPreview(URL.createObjectURL(file));
    setFormErrors((current) => ({ ...current, gambar: '' }));
  };

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setFormErrors({});
    setPreview(null);
  };

  const closeForm = () => {
    if (submitting) return;
    setFormOpen(false);
    resetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (formErrors.gambar && !form.gambar) errs.gambar = formErrors.gambar;
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    if (!kendaraan) {
      toast.error('Akun Anda belum memiliki kendaraan yang ditugaskan');
      return;
    }
    setSubmitting(true);
    try {
      const dataUrl = await readImageAsDataUrl(form.gambar);
      const { data } = await bensinService.create({
        nominal: Number(form.nominal),
        bank: form.bank.trim(),
        no_rekening: form.no_rekening.trim(),
        driver_id: user.id,
        kendaraan_id: kendaraan.id,
        gambar: dataUrl,
      });
      toast.success('Struk bensin berhasil dikirim!');
      setFormOpen(false);
      resetForm();
      setStruks((current) => [data, ...current]);
    } catch (err) { toast.error(err.message || 'Terjadi kesalahan'); }
    finally { setSubmitting(false); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Batalkan pengajuan struk bensin?')) return;
    setCancelingId(id);
    try {
      const { data } = await bensinService.cancel(id, user.id);
      setStruks((current) => current.map((receipt) => (receipt.id === id ? data : receipt)));
      toast.success('Pengajuan dibatalkan');
    } catch (err) { toast.error(err.message || 'Gagal membatalkan'); }
    finally { setCancelingId(null); }
  };

  return (
    <AppLayout hideNavigation>
      <DriverShell activePath="/driver/struk-bensin">
      <Box component="section" aria-label="Struk Bensin">
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: { xs: 'stretch', sm: 'center' },
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 2,
            mb: 3.5,
          }}
        >
          <Box>
            <Typography component="h1" sx={{ color: '#F8F3FA', fontSize: { xs: '1.65rem', sm: '2rem' }, fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.15, mb: 0.6 }}>
              Struk Bensin
            </Typography>
            <Typography variant="body2" sx={{ color: '#A99FB4' }}>
              Upload bukti resi pengisian bahan bakar untuk pengajuan reimburse
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => { resetForm(); setFormOpen(true); }}
            disabled={!kendaraan || loading}
            aria-label="Upload struk bensin baru"
            sx={{
              minHeight: 44,
              px: 2.5,
              borderRadius: '10px',
              background: 'linear-gradient(135deg,#D97706,#F59E0B)',
              flexShrink: 0,
              alignSelf: { xs: 'flex-start', sm: 'auto' },
            }}
          >
            Upload Struk
          </Button>
        </Box>

        {!loading && !error && !kendaraan && (
          <Box role="alert" sx={{ p: 2, mb: 3, borderRadius: 'var(--radius-md)', color: '#FCD34D', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)' }}>
            Akun Anda belum memiliki kendaraan yang ditugaskan. Hubungi admin sebelum mengirim struk.
          </Box>
        )}

        {loading && <LoadingSkeleton rows={4} height={80} />}
        {error && <ErrorState message={error} onRetry={retryFetch} />}
        {!loading && !error && struks.length === 0 && <EmptyState message="Belum ada struk bensin" />}

        {!loading && !error && (
          <Box component="ul" aria-label="Daftar struk bensin" sx={{ listStyle: 'none', p: 0, m: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {struks.map((s) => (
              <Card
                component="li"
                key={s.id}
                className="animate-fadeInUp"
                sx={{
                  background: 'linear-gradient(135deg, rgba(24,14,28,0.92), rgba(20,16,32,0.9))',
                  border: '1px solid rgba(255,110,137,0.18)',
                  borderRadius: '14px',
                }}
              >
                <CardContent sx={{ p: { xs: 2.25, sm: 2.75 }, '&:last-child': { pb: { xs: 2.25, sm: 2.75 } }, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box
                      component={s.gambar ? 'button' : 'div'}
                      type={s.gambar ? 'button' : undefined}
                      onClick={s.gambar ? () => setViewImage({ title: 'Bukti Resi Bensin', src: s.gambar }) : undefined}
                      sx={{
                        p: 0,
                        border: 'none',
                        cursor: s.gambar ? 'pointer' : 'default',
                        width: 52,
                        height: 52,
                        borderRadius: '12px',
                        background: 'rgba(245,158,11,0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        overflow: 'hidden',
                      }}
                      aria-label={s.gambar ? 'Lihat foto resi bensin' : undefined}
                    >
                      {s.gambar ? (
                        <img src={s.gambar} alt="Resi bensin" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <LocalGasStationIcon sx={{ color: '#F59E0B', fontSize: 24 }} />
                      )}
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={700} sx={{ color: '#22C55E', mb: 0.25 }}>{fmt(s.nominal)}</Typography>
                      <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>
                        {s.kendaraan?.merek} · {s.kendaraan?.plat_nomor} · {new Date(s.created_at).toLocaleDateString('id-ID')}
                      </Typography>
                      {(s.bank || s.no_rekening) && (
                        <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                          {s.bank || 'Rekening'} {s.no_rekening ? `• ${s.no_rekening}` : ''}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                    {s.bukti_reimburse && (
                      <Button
                        size="small"
                        startIcon={<VisibilityOutlinedIcon sx={{ fontSize: '0.95rem !important' }} />}
                        onClick={() => setViewImage({ title: 'Bukti Transfer Reimburse', src: s.bukti_reimburse })}
                        sx={{ textTransform: 'none', color: '#34D399', fontSize: '0.78rem', fontWeight: 600 }}
                      >
                        Bukti Transfer
                      </Button>
                    )}
                    <Chip
                      label={STATUS_LABELS[s.status] || s.status}
                      color={STATUS_COLORS[s.status] || 'default'}
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                    {s.status === 'Pending' && (
                      <IconButton size="small" onClick={() => handleCancel(s.id)} disabled={cancelingId !== null} aria-label={`Batalkan struk bensin ${fmt(s.nominal)}`} sx={{ color: '#EF4444', '&:hover': { background: 'rgba(239,68,68,0.1)' } }}>
                        {cancelingId === s.id ? '…' : <CancelIcon fontSize="small" />}
                      </IconButton>
                    )}
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}

        {/* Upload modal */}
        <Dialog open={formOpen} onClose={closeForm} maxWidth="xs" fullWidth PaperProps={{ sx: { background: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-xl)' } }} aria-labelledby="bensin-modal-title">
          <DialogTitle id="bensin-modal-title" sx={{ fontWeight: 700, color: '#F1F5F9' }}>Upload Struk Bensin</DialogTitle>
          <Box component="form" onSubmit={handleSubmit} noValidate aria-label="Form upload struk bensin">
            <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.25, pt: 1 }}>
              <TextField
                label="Nominal (Rp)"
                type="number"
                value={form.nominal}
                onChange={(e) => { setForm((p) => ({ ...p, nominal: e.target.value })); setFormErrors((p) => ({ ...p, nominal: '' })); }}
                error={!!formErrors.nominal}
                helperText={formErrors.nominal}
                fullWidth required
                inputProps={{ min: 10000, max: 5000000, 'aria-required': true }}
                InputProps={{ startAdornment: <InputAdornment position="start"><AttachMoneyIcon sx={{ color: '#475569', fontSize: 20 }} /></InputAdornment> }}
              />

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '140px 1fr' }, gap: 1.5 }}>
                <FormControl fullWidth size="small">
                  <InputLabel id="bank-select-label">Bank / E-Wallet</InputLabel>
                  <Select
                    labelId="bank-select-label"
                    value={form.bank}
                    label="Bank / E-Wallet"
                    onChange={(e) => setForm((p) => ({ ...p, bank: e.target.value }))}
                  >
                    <MenuItem value=""><em>Tidak dipilih</em></MenuItem>
                    {BANK_OPTIONS.map((bank) => (
                      <MenuItem key={bank} value={bank}>{bank}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField
                  size="small"
                  label="Nomor Rekening / E-Wallet"
                  value={form.no_rekening}
                  onChange={(e) => setForm((p) => ({ ...p, no_rekening: e.target.value }))}
                  placeholder="Contoh: 888755515"
                  inputProps={{ maxLength: 40 }}
                  fullWidth
                />
              </Box>

              {/* Required receipt image upload */}
              <Box>
                <Typography variant="caption" sx={{ color: '#CBD5E1', fontWeight: 700, mb: 1, display: 'block' }}>
                  Foto Resi / Struk Bensin <Box component="span" sx={{ color: '#EF4444' }}>*</Box>
                </Typography>
                <Box
                  component="label"
                  htmlFor="struk-upload"
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: 2,
                    border: formErrors.gambar ? '2px dashed #EF4444' : '2px dashed rgba(255,255,255,0.16)',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    background: preview ? 'transparent' : 'rgba(255,255,255,0.02)',
                    transition: 'border-color 0.2s',
                    '&:hover': { borderColor: formErrors.gambar ? '#EF4444' : 'rgba(245,158,11,0.5)' },
                  }}
                  aria-label="Upload foto struk bensin (wajib)"
                >
                  {preview ? (
                    <img src={preview} alt="Preview struk bensin" style={{ maxHeight: 160, borderRadius: 8, objectFit: 'contain' }} />
                  ) : (
                    <>
                      <PhotoCameraIcon sx={{ color: formErrors.gambar ? '#F87171' : '#94A3B8', fontSize: 28, mb: 1 }} aria-hidden="true" />
                      <Typography variant="caption" sx={{ color: '#94A3B8', textAlign: 'center' }}>
                        Wajib upload foto resi (JPEG, PNG, atau WebP, maks. 1 MB)
                      </Typography>
                    </>
                  )}
                  <input id="struk-upload" type="file" accept=".jpg,.jpeg,.png,.webp" hidden onChange={handleImageChange} aria-label="Pilih foto struk JPEG, PNG, atau WebP" />
                </Box>
                {formErrors.gambar && (
                  <Typography role="alert" variant="caption" sx={{ color: '#F87171', mt: 0.75, display: 'block' }}>
                    {formErrors.gambar}
                  </Typography>
                )}
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
              <Button onClick={closeForm} sx={{ color: '#64748B' }} disabled={submitting}>Batal</Button>
              <Button type="submit" variant="contained" disabled={submitting} sx={{ background: 'linear-gradient(135deg,#D97706,#F59E0B)' }}>
                {submitting ? 'Mengirim...' : 'Kirim'}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>

        {/* Image preview modal */}
        <Dialog open={Boolean(viewImage)} onClose={() => setViewImage(null)} maxWidth="md" fullWidth PaperProps={{ sx: { background: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-xl)' } }}>
          <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#F1F5F9', fontWeight: 700 }}>
            {viewImage?.title}
            <IconButton onClick={() => setViewImage(null)} aria-label="Tutup pratinjau" size="small" sx={{ color: '#94A3B8' }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            {viewImage && (
              <Box component="img" src={viewImage.src} alt={viewImage.title} sx={{ width: '100%', maxHeight: '72vh', objectFit: 'contain', borderRadius: '8px' }} />
            )}
          </DialogContent>
        </Dialog>
      </Box>
      </DriverShell>
    </AppLayout>
  );
}
