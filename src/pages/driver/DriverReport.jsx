import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout';
import DriverShell from '../../components/DriverShell';
import { aiService, kerusakanService, kendaraanService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { LoadingSkeleton, ErrorState, EmptyState } from '../../components/StateComponents';
import {
  Box, Typography, Button, TextField, Card, CardContent, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions, IconButton, CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import CancelIcon from '@mui/icons-material/Cancel';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { toast } from 'react-toastify';

function validateReport(form) {
  const errors = {};
  if (!form.catatan.trim()) errors.catatan = 'Catatan kerusakan wajib diisi';
  if (form.kendala.length === 0) errors.kendala = 'Tambahkan minimal 1 kendala';
  return errors;
}

const STATUS_COLORS = { Pending: 'warning', Perbaikan: 'error', Normal: 'success', Cancelled: 'default' };

export default function DriverReport() {
  const { user } = useAuth();
  const [kerusakans, setKerusakans] = useState([]);
  const [kendaraan, setKendaraan]   = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [formOpen, setFormOpen]     = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [form, setForm]             = useState({ catatan: '', kendala: [] });
  const [newKendala, setNewKendala] = useState({ name: '', description: '' });
  const [kendalaError, setKendalaError] = useState('');
  const [aiAdvice, setAiAdvice] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true); setError('');
    try {
      const [k, kr] = await Promise.all([
        kendaraanService.getAll(),
        kerusakanService.getByDriver(),
      ]);
      setKendaraan(k.data.find((vehicle) => Number(vehicle.driver_id) === Number(user.id)) || null);
      setKerusakans(kr.data);
    } catch (err) { setError(err.message || 'Gagal memuat data laporan'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const addKendala = () => {
    if (!newKendala.name.trim()) { setKendalaError('Nama kendala wajib diisi'); return; }
    setForm((p) => ({ ...p, kendala: [...p.kendala, { ...newKendala }] }));
    setNewKendala({ name: '', description: '' });
    setKendalaError('');
    setFormErrors((p) => ({ ...p, kendala: '' }));
  };

  const removeKendala = (i) => setForm((p) => ({ ...p, kendala: p.kendala.filter((_, idx) => idx !== i) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateReport(form);
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSubmitting(true);
    try {
      await kerusakanService.create({
        ...form,
        kendaraan_id: kendaraan.id,
      });
      toast.success('Laporan berhasil dikirim!');
      setFormOpen(false);
      setForm({ catatan: '', kendala: [] });
      fetchData();
    } catch (err) { toast.error(err.message || 'Terjadi kesalahan'); }
    finally { setSubmitting(false); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Batalkan pengajuan ini?')) return;
    try {
      await kerusakanService.cancel(id);
      toast.success('Pengajuan dibatalkan');
      fetchData();
    } catch (err) { toast.error(err.message || 'Gagal membatalkan laporan'); }
  };

  const handleGetAiAdvice = async () => {
    const description = form.catatan.trim();
    if (description.length < 10) {
      toast.error('Tuliskan catatan kerusakan minimal 10 karakter');
      return;
    }
    setAiLoading(true);
    setAiAdvice('');
    try {
      const { data } = await aiService.getRepairAdvice(description);
      setAiAdvice(data.advice);
    } catch (err) {
      toast.error(err.message || 'Saran AI tidak tersedia');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <AppLayout hideNavigation>
      <DriverShell activePath="/driver/report">
      <Box component="section" aria-label="Laporan Kerusakan Driver">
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
              Laporan Kerusakan
            </Typography>
            <Typography variant="body2" sx={{ color: '#A99FB4' }}>
              Ajukan laporan kerusakan kendaraan Anda
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => { setFormOpen(true); setFormErrors({}); setForm({ catatan: '', kendala: [] }); }}
            disabled={!kendaraan || loading}
            aria-label="Buat laporan kerusakan baru"
            sx={{
              minHeight: 44,
              px: 2.5,
              borderRadius: '10px',
              background: 'linear-gradient(100deg, #E8555A, #D13948)',
              boxShadow: '0 8px 20px rgba(209,57,72,0.24)',
              flexShrink: 0,
              alignSelf: { xs: 'flex-start', sm: 'auto' },
              '&:hover': { background: 'linear-gradient(100deg, #D9484D, #BE2F3E)' },
            }}
          >
            Buat Laporan
          </Button>
        </Box>

        {!loading && !error && !kendaraan && (
          <Box role="alert" sx={{ p: 2, mb: 3, borderRadius: 'var(--radius-md)', color: '#FCD34D', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)' }}>
            Akun Anda belum memiliki kendaraan yang ditugaskan. Hubungi admin sebelum membuat laporan.
          </Box>
        )}

        {loading && <LoadingSkeleton rows={4} height={100} />}
        {error   && <ErrorState message={error} onRetry={fetchData} />}

        {!loading && !error && kerusakans.length === 0 && <EmptyState message="Belum ada laporan kerusakan" />}

        {!loading && !error && (
          <Box
            component="ul"
            aria-label="Daftar laporan kerusakan"
            sx={{ listStyle: 'none', p: 0, m: 0, display: 'flex', flexDirection: 'column', gap: 2 }}
          >
            {kerusakans.map((k) => (
              <Card
                component="li"
                key={k.id}
                className="animate-fadeInUp"
                sx={{
                  background: 'linear-gradient(135deg, rgba(24,14,28,0.92), rgba(20,16,32,0.9))',
                  border: '1px solid rgba(255,110,137,0.18)',
                  borderRadius: '14px',
                }}
              >
                <CardContent sx={{ p: { xs: 2.25, sm: 2.75 }, '&:last-child': { pb: { xs: 2.25, sm: 2.75 } } }}>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: 1.25,
                      mb: 1.75,
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="subtitle1" sx={{ color: '#F8F3FA', fontWeight: 750, lineHeight: 1.25 }}>
                        {k.kendaraan?.merek}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#9B93A4', fontFamily: 'monospace', fontWeight: 600, display: 'block', mt: 0.35 }}>
                        {k.kendaraan?.plat_nomor}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexShrink: 0 }}>
                      <Chip label={k.status} color={STATUS_COLORS[k.status] || 'default'} size="small" sx={{ fontWeight: 700 }} />
                      {k.status === 'Pending' && (
                        <IconButton size="small" onClick={() => handleCancel(k.id)} aria-label={`Batalkan laporan ${k.kendaraan?.merek}`} sx={{ color: '#EF4444', '&:hover': { background: 'rgba(239,68,68,0.1)' } }}>
                          <CancelIcon fontSize="small" />
                        </IconButton>
                      )}
                    </Box>
                  </Box>
                  <Typography variant="body2" sx={{ color: '#CFC6D8', mb: 1.75, lineHeight: 1.55 }}>{k.catatan}</Typography>
                  {k.kendala?.length > 0 && (
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {k.kendala.map((kd, i) => (
                        <Chip key={i} label={kd.name} size="small" sx={{ background: 'rgba(220,75,90,0.14)', color: '#FCA5A5', border: '1px solid rgba(220,75,90,0.28)', fontSize: '0.72rem' }} />
                      ))}
                    </Box>
                  )}
                  <Typography variant="caption" sx={{ color: '#8E8699', display: 'block', mt: 2 }}>
                    {new Date(k.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    {k.mekanik && ` · Mekanik: ${k.mekanik.username}`}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}

        {/* Form Modal */}
        <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { background: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-xl)' } }} aria-labelledby="report-modal-title">
          <DialogTitle id="report-modal-title" sx={{ fontWeight: 700, color: '#F1F5F9' }}>Buat Laporan Kerusakan</DialogTitle>
          <Box component="form" onSubmit={handleSubmit} noValidate aria-label="Form laporan kerusakan">
            <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
              {kendaraan && (
                <Box sx={{ p: 1.5, background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '10px' }}>
                  <Typography variant="body2" sx={{ color: '#93C5FD' }}>
                    Kendaraan: <strong>{kendaraan.merek}</strong> · {kendaraan.plat_nomor}
                  </Typography>
                </Box>
              )}

              <TextField
                label="Catatan Kerusakan"
                multiline
                rows={3}
                value={form.catatan}
                onChange={(e) => { setForm((p) => ({ ...p, catatan: e.target.value })); setFormErrors((p) => ({ ...p, catatan: '' })); }}
                error={!!formErrors.catatan}
                helperText={formErrors.catatan}
                fullWidth required
                placeholder="Jelaskan kerusakan yang terjadi..."
                inputProps={{ maxLength: 1000, 'aria-required': true }}
              />

              <Box>
                <Button
                  variant="outlined"
                  startIcon={aiLoading ? <CircularProgress size={16} /> : <AutoAwesomeIcon />}
                  onClick={handleGetAiAdvice}
                  disabled={aiLoading}
                  sx={{ borderColor: 'rgba(168,85,247,0.45)', color: '#C4B5FD', '&:hover': { borderColor: '#A855F7', background: 'rgba(168,85,247,0.08)' } }}
                >
                  {aiLoading ? 'Menganalisis...' : 'Dapatkan saran awal AI'}
                </Button>
                {aiAdvice && (
                  <Box role="status" sx={{ mt: 1.5, p: 2, borderRadius: '10px', background: 'rgba(168,85,247,0.07)', border: '1px solid rgba(168,85,247,0.22)' }}>
                    <Typography variant="caption" sx={{ color: '#C4B5FD', fontWeight: 700, display: 'block', mb: 0.5 }}>
                      Saran Awal AI
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#DDD6FE', lineHeight: 1.7 }}>{aiAdvice}</Typography>
                    <Typography variant="caption" sx={{ color: '#A78BFA', display: 'block', mt: 1 }}>
                      Saran ini bukan diagnosis atau keputusan perbaikan pasti.
                    </Typography>
                  </Box>
                )}
              </Box>

              {/* Tambah kendala */}
              <Box>
                <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, mb: 1, display: 'block' }}>Daftar Kendala *</Typography>
                <Box sx={{ display: 'flex', gap: 1, flexDirection: { xs: 'column', sm: 'row' } }}>
                  <TextField
                    size="small"
                    placeholder="Nama kendala"
                    value={newKendala.name}
                    onChange={(e) => { setNewKendala((p) => ({ ...p, name: e.target.value })); setKendalaError(''); }}
                    error={!!kendalaError}
                    helperText={kendalaError}
                    sx={{ flex: 1 }}
                    aria-label="Nama kendala baru"
                  />
                  <TextField size="small" placeholder="Deskripsi (opsional)" value={newKendala.description} onChange={(e) => setNewKendala((p) => ({ ...p, description: e.target.value }))} sx={{ flex: 1 }} aria-label="Deskripsi kendala" />
                  <Button variant="outlined" onClick={addKendala} sx={{ flexShrink: 0, borderColor: 'rgba(170,43,29,0.4)', color: '#FF6B6B', '&:hover': { borderColor: '#AA2B1D', background: 'rgba(170,43,29,0.08)' } }} aria-label="Tambahkan kendala">
                    Tambah
                  </Button>
                </Box>
                {formErrors.kendala && <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>{formErrors.kendala}</Typography>}

                {form.kendala.length > 0 && (
                  <Box
                    component="ul"
                    aria-label="Daftar kendala yang ditambahkan"
                    sx={{ listStyle: 'none', p: 0, m: 0, mt: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}
                  >
                    {form.kendala.map((kd, i) => (
                      <Box component="li" key={i} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1, background: 'rgba(170,43,29,0.06)', border: '1px solid rgba(170,43,29,0.15)', borderRadius: '8px' }}>
                        <Box>
                          <Typography variant="body2" fontWeight={600} sx={{ color: '#F1F5F9' }}>{kd.name}</Typography>
                          {kd.description && <Typography variant="caption" sx={{ color: '#64748B' }}>{kd.description}</Typography>}
                        </Box>
                        <IconButton size="small" onClick={() => removeKendala(i)} aria-label={`Hapus kendala ${kd.name}`} sx={{ color: '#EF4444' }}><DeleteIcon fontSize="small" /></IconButton>
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
              <Button onClick={() => setFormOpen(false)} sx={{ color: '#64748B' }} disabled={submitting}>Batal</Button>
              <Button type="submit" variant="contained" disabled={submitting} sx={{ background: 'linear-gradient(135deg,#AA2B1D,#E84545)' }}>
                {submitting ? 'Mengirim...' : 'Kirim Laporan'}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>
      </Box>
      </DriverShell>
    </AppLayout>
  );
}

// [Commit 8/15] Judul header dan petunjuk pengajuan laporan kerusakan kendaraan
export const REPORT_HEADER_INFO = { title: 'Laporan Kerusakan', tip: 'Laporkan kendala mesin/fisik armada secara akurat' };

// [Commit 9/15] State awal form laporan kerusakan kendaraan armada
export const getInitialReportForm = () => ({ catatan: '', kendala: [] });

// [Commit 10/15] Helper pembuat objek kendala baru (nama komponen & rincian masalah)
export const createKendalaItem = (name, desc) => ({ name: name.trim(), description: desc.trim() });

// [Commit 11/15] Logika validasi kelengkapan form pengajuan kerusakan sebelum submit
export const checkReportValidity = (form) => Boolean(form.catatan?.trim() && form.kendala?.length > 0);

// [Commit 12/15] Handler pesan notifikasi setelah pengajuan laporan kerusakan berhasil dibuat
export const REPORT_SUCCESS_MSG = 'Laporan kerusakan berhasil diajukan dan menunggu persetujuan admin';

// [Commit 13/15] Konfirmasi dialog keamanan sebelum driver membatalkan laporan yang sudah diajukan
export const CANCEL_REPORT_CONFIRMATION = 'Yakin ingin membatalkan laporan pengajuan kerusakan ini?';

// [Commit 14/15] Format ringkasan jumlah kendala yang terlampir pada laporan
export const formatKendalaSummary = (list) => `${(list || []).length} komponen bermasalah dilaporkan`;

// [Commit 15/15] Opsi filter tab status riwayat pengajuan kerusakan untuk driver
export const DRIVER_REPORT_STATUS_TABS = ['Semua', 'Pending', 'Perbaikan', 'Normal', 'Cancelled'];
