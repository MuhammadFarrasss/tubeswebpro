// DriverTowing.jsx - Fitur Permintaan Derek / Towing Kendaraan Darurat
// Tanggung jawab: Farras (feature/farras)
import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout';
import DriverShell from '../../components/DriverShell';
import { towingService, kendaraanService } from '../../services/api';
import { useAuth } from '../../contexts/useAuthContext';
import { LoadingSkeleton, ErrorState, EmptyState } from '../../components/StateComponents';
import {
  Box, Typography, Button, TextField, Card, CardContent, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions, IconButton,
  CircularProgress, Link,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CancelIcon from '@mui/icons-material/Cancel';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { toast } from 'react-toastify';

const STATUS_COLORS = { Pending: 'warning', Diproses: 'info', Selesai: 'success', Cancelled: 'default' };
const MAX_LOKASI_WITH_GPS = 272;

function getMapsUrl(item) {
  if (item.latitude != null && item.longitude != null) {
    return `https://www.google.com/maps?q=${item.latitude},${item.longitude}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.lokasi || '')}`;
}

function getGeoErrorMessage(err) {
  if (!err) return 'Gagal mengambil lokasi GPS.';
  if (err.code === 1) return 'Izin lokasi ditolak. Aktifkan izin lokasi di browser Anda.';
  if (err.code === 2) return 'Sinyal lokasi tidak tersedia. Pastikan GPS perangkat aktif.';
  if (err.code === 3) return 'Waktu pengambilan lokasi habis. Coba lagi.';
  return err.message || 'Gagal mengambil lokasi GPS.';
}

async function reverseGeocode(lat, lng) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&accept-language=id`,
      { signal: controller.signal },
    );
    if (!response.ok) return null;
    const data = await response.json();
    if (typeof data?.display_name === 'string' && data.display_name.trim()) {
      return data.display_name.trim();
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function validate(form) {
  const errors = {};
  const hasGps = form.latitude != null && form.longitude != null;
  const maxLen = hasGps ? MAX_LOKASI_WITH_GPS : 300;
  if (!form.lokasi.trim()) errors.lokasi = 'Lokasi wajib diisi';
  else if (form.lokasi.trim().length < 10 || form.lokasi.trim().length > maxLen) {
    errors.lokasi = `Lokasi harus terdiri dari 10 sampai ${maxLen} karakter`;
  }
  if (form.catatan.trim().length > 250) errors.catatan = 'Catatan maksimal 250 karakter';
  return errors;
}

const INITIAL_FORM = { lokasi: '', catatan: '', latitude: null, longitude: null };

export default function DriverTowing() {
  const { user } = useAuth();
  const [towings, setTowings] = useState([]);
  const [kendaraan, setKendaraan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [form, setForm] = useState(INITIAL_FORM);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [cancelingId, setCancelingId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const [t, k] = await Promise.all([
          towingService.getAll({ driver_id: user.id }),
          kendaraanService.getAll(),
        ]);
        if (!active) return;
        setTowings(t.data);
        setKendaraan(k.data.find((item) => Number(item.driver_id) === Number(user.id)) || null);
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat data towing');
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

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setFormErrors({});
    setGpsError('');
    setGpsLoading(false);
  };

  const closeForm = () => {
    if (submitting) return;
    setFormOpen(false);
    resetForm();
  };

  const handleGetGpsLocation = () => {
    if (!navigator.geolocation) {
      setGpsError('Browser Anda tidak mendukung fitur GPS/Geolocation.');
      return;
    }

    setGpsLoading(true);
    setGpsError('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = Number(position.coords.latitude.toFixed(5));
        const lng = Number(position.coords.longitude.toFixed(5));
        const address = await reverseGeocode(lat, lng);
        const resolvedLocation = address
          ? address.slice(0, MAX_LOKASI_WITH_GPS).trim()
          : `Lokasi GPS: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;

        setForm((prev) => ({
          ...prev,
          lokasi: resolvedLocation,
          latitude: lat,
          longitude: lng,
        }));
        setFormErrors((prev) => ({ ...prev, lokasi: '' }));
        setGpsLoading(false);

        if (address) {
          toast.success('Lokasi GPS berhasil diambil');
        } else {
          toast.info('Koordinat GPS didapat, silakan lengkapi detail alamat jika perlu');
        }
      },
      (geoError) => {
        setGpsError(getGeoErrorMessage(geoError));
        setGpsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  };

  const handleClearGps = () => {
    setForm((prev) => ({ ...prev, latitude: null, longitude: null }));
    setGpsError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    if (!kendaraan) {
      toast.error('Akun Anda belum memiliki kendaraan yang ditugaskan');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        lokasi: form.lokasi.trim(),
        catatan: form.catatan.trim(),
        driver_id: user.id,
        kendaraan_id: kendaraan.id,
      };
      if (form.latitude != null && form.longitude != null) {
        payload.latitude = form.latitude;
        payload.longitude = form.longitude;
      }

      const { data } = await towingService.create(payload);
      toast.success('Request towing berhasil dikirim!');
      setFormOpen(false);
      resetForm();
      setTowings((current) => [data, ...current]);
    } catch (err) { toast.error(err.message || 'Terjadi kesalahan'); }
    finally { setSubmitting(false); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Batalkan request towing ini?')) return;
    setCancelingId(id);
    try {
      const { data } = await towingService.cancel(id, user.id);
      setTowings((current) => current.map((requestItem) => (requestItem.id === id ? data : requestItem)));
      toast.success('Request dibatalkan');
    } catch (err) { toast.error(err.message || 'Gagal membatalkan request towing'); }
    finally { setCancelingId(null); }
  };

  const hasCoords = form.latitude != null && form.longitude != null;

  return (
    <AppLayout hideNavigation>
      <DriverShell activePath="/driver/towing">
      <Box component="section" aria-label="Request Towing">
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
              Request Towing
            </Typography>
            <Typography variant="body2" sx={{ color: '#A99FB4' }}>
              Minta bantuan derek kendaraan Anda dengan lokasi GPS real-time
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => { resetForm(); setFormOpen(true); }}
            disabled={!kendaraan || loading}
            aria-label="Buat request towing baru"
            sx={{
              minHeight: 44,
              px: 2.5,
              borderRadius: '10px',
              background: 'linear-gradient(135deg,#1D4ED8,#3B82F6)',
              flexShrink: 0,
              alignSelf: { xs: 'flex-start', sm: 'auto' },
            }}
          >
            Request Towing
          </Button>
        </Box>

        {/* Info card */}
        <Card sx={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 'var(--radius-lg)', mb: 3 }}>
          <CardContent sx={{ p: 2, display: 'flex', gap: 1.5, alignItems: 'center' }}>
            <LocalShippingIcon sx={{ color: '#93C5FD', fontSize: 24 }} aria-hidden="true" />
            <Typography variant="body2" sx={{ color: '#93C5FD' }}>
              Layanan towing tersedia 24/7. Gunakan tombol Ambil Lokasi GPS agar titik kendaraan Anda terkirim secara akurat ke admin.
            </Typography>
          </CardContent>
        </Card>

        {!loading && !error && !kendaraan && (
          <Box role="alert" sx={{ p: 2, mb: 3, borderRadius: 'var(--radius-md)', color: '#FCD34D', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)' }}>
            Akun Anda belum memiliki kendaraan yang ditugaskan. Hubungi admin sebelum membuat request towing.
          </Box>
        )}

        {loading && <LoadingSkeleton rows={3} height={100} />}
        {error && <ErrorState message={error} onRetry={retryFetch} />}
        {!loading && !error && towings.length === 0 && <EmptyState message="Belum ada request towing" />}

        {!loading && !error && (
          <Box component="ul" aria-label="Daftar request towing" sx={{ listStyle: 'none', p: 0, m: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {towings.map((t) => (
              <Card
                component="li"
                key={t.id}
                className="animate-fadeInUp"
                sx={{
                  background: 'linear-gradient(135deg, rgba(24,14,28,0.92), rgba(20,16,32,0.9))',
                  border: '1px solid rgba(255,110,137,0.18)',
                  borderRadius: '14px',
                }}
              >
                <CardContent sx={{ p: { xs: 2.25, sm: 2.75 }, '&:last-child': { pb: { xs: 2.25, sm: 2.75 } } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1.5, mb: 2 }}>
                    <Box>
                      <Typography variant="subtitle1" sx={{ color: '#F8F3FA', fontWeight: 750, mb: 0.25 }}>
                        {t.kendaraan?.merek}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#9B93A4', fontFamily: 'monospace', fontWeight: 600 }}>
                        {t.kendaraan?.plat_nomor}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                      <Chip label={t.status} color={STATUS_COLORS[t.status] || 'default'} size="small" sx={{ fontWeight: 700 }} />
                      {t.status === 'Pending' && (
                        <IconButton size="small" onClick={() => handleCancel(t.id)} disabled={cancelingId !== null} aria-label={`Batalkan request towing kendaraan ${t.kendaraan?.merek}`} sx={{ color: '#EF4444', '&:hover': { background: 'rgba(239,68,68,0.1)' } }}>
                          {cancelingId === t.id ? '…' : <CancelIcon fontSize="small" />}
                        </IconButton>
                      )}
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 1 }}>
                    <LocationOnIcon sx={{ color: '#64748B', fontSize: 18, mt: 0.25, flexShrink: 0 }} aria-hidden="true" />
                    <Box>
                      <Typography variant="body2" sx={{ color: '#94A3B8' }}>{t.lokasi}</Typography>
                      <Link
                        href={getMapsUrl(t)}
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="hover"
                        sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, mt: 0.5, fontSize: '0.78rem', color: '#60A5FA', fontWeight: 600 }}
                      >
                        Lihat di Google Maps <OpenInNewIcon sx={{ fontSize: 13 }} />
                      </Link>
                    </Box>
                  </Box>

                  {t.catatan && (
                    <Typography variant="body2" sx={{ color: '#64748B', fontSize: '0.8rem', mt: 1, pl: 3.5 }}>
                      {t.catatan}
                    </Typography>
                  )}

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', mt: 1.5 }}>
                    <Typography variant="caption" sx={{ color: '#475569' }}>
                      {new Date(t.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </Typography>
                    {t.latitude != null && t.longitude != null && (
                      <Typography variant="caption" sx={{ color: '#64748B', fontFamily: 'monospace' }}>
                        {t.latitude.toFixed(5)}, {t.longitude.toFixed(5)}
                      </Typography>
                    )}
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}

        {/* Form Modal */}
        <Dialog open={formOpen} onClose={closeForm} maxWidth="sm" fullWidth PaperProps={{ sx: { background: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-xl)' } }} aria-labelledby="towing-modal-title">
          <DialogTitle id="towing-modal-title" sx={{ fontWeight: 700, color: '#F1F5F9' }}>Request Towing</DialogTitle>
          <Box component="form" onSubmit={handleSubmit} noValidate aria-label="Form request towing">
            <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
              {kendaraan && (
                <Box sx={{ p: 1.5, background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '10px' }}>
                  <Typography variant="body2" sx={{ color: '#93C5FD' }}>
                    Kendaraan: <strong>{kendaraan.merek}</strong> · {kendaraan.plat_nomor}
                  </Typography>
                </Box>
              )}

              {/* GPS capture controls */}
              <Box sx={{ p: 1.5, borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.25 }}>
                  <Button
                    type="button"
                    variant="outlined"
                    size="small"
                    startIcon={gpsLoading ? <CircularProgress size={16} color="inherit" /> : <MyLocationIcon fontSize="small" />}
                    onClick={handleGetGpsLocation}
                    disabled={gpsLoading || submitting}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 600,
                      borderColor: 'rgba(96,165,250,0.45)',
                      color: '#93C5FD',
                      '&:hover': { borderColor: '#60A5FA', background: 'rgba(59,130,246,0.12)' },
                    }}
                  >
                    {gpsLoading ? 'Mengambil GPS...' : 'Ambil Lokasi GPS'}
                  </Button>

                  {hasCoords && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Link
                        href={`https://www.google.com/maps?q=${form.latitude},${form.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="hover"
                        sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, fontSize: '0.78rem', color: '#34D399', fontWeight: 600 }}
                      >
                        {form.latitude.toFixed(5)}, {form.longitude.toFixed(5)} <OpenInNewIcon sx={{ fontSize: 13 }} />
                      </Link>
                      <Button type="button" size="small" onClick={handleClearGps} sx={{ minWidth: 0, p: 0.5, fontSize: '0.72rem', color: '#94A3B8', textTransform: 'none' }}>
                        Hapus
                      </Button>
                    </Box>
                  )}
                </Box>

                {gpsError && (
                  <Typography variant="caption" sx={{ display: 'block', mt: 1, color: '#F87171' }} role="alert">
                    {gpsError}
                  </Typography>
                )}
                {!gpsError && !hasCoords && (
                  <Typography variant="caption" sx={{ display: 'block', mt: 0.9, color: '#64748B' }}>
                    Klik untuk mengambil koordinat GPS perangkat dan mengisi alamat secara otomatis.
                  </Typography>
                )}
              </Box>

              <TextField
                label="Lokasi Saat Ini *"
                value={form.lokasi}
                onChange={(e) => { setForm((p) => ({ ...p, lokasi: e.target.value })); setFormErrors((p) => ({ ...p, lokasi: '' })); }}
                error={!!formErrors.lokasi}
                helperText={
                  formErrors.lokasi
                  || `Contoh: Jl. Sudirman No. 45, Jakarta Pusat (${form.lokasi.length}/${hasCoords ? MAX_LOKASI_WITH_GPS : 300})`
                }
                fullWidth
                required
                autoFocus
                placeholder="Ambil via GPS atau masukkan lokasi lengkap..."
                InputProps={{ startAdornment: <LocationOnIcon sx={{ mr: 1, color: '#475569', fontSize: 20 }} aria-hidden="true" /> }}
                inputProps={{ maxLength: hasCoords ? MAX_LOKASI_WITH_GPS : 300, 'aria-required': true }}
              />

              <TextField
                label="Catatan Kondisi Kendaraan"
                multiline
                rows={3}
                value={form.catatan}
                onChange={(e) => { setForm((p) => ({ ...p, catatan: e.target.value })); setFormErrors((p) => ({ ...p, catatan: '' })); }}
                error={!!formErrors.catatan}
                helperText={formErrors.catatan || `${form.catatan.length}/250 karakter`}
                fullWidth
                placeholder="Jelaskan kondisi kendaraan, apakah mogok, kecelakaan, dll..."
                inputProps={{ maxLength: 250 }}
              />
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
              <Button onClick={closeForm} sx={{ color: '#64748B' }} disabled={submitting}>Batal</Button>
              <Button type="submit" variant="contained" disabled={submitting || gpsLoading} sx={{ background: 'linear-gradient(135deg,#1D4ED8,#3B82F6)' }}>
                {submitting ? 'Mengirim...' : 'Kirim Request'}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>
      </Box>
      </DriverShell>
    </AppLayout>
  );
}
