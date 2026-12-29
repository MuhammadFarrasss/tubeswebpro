import React, { useState, useEffect, useRef } from 'react';
import AppLayout from '../../components/AppLayout';
import AdminTopBar from '../../components/AdminTopBar';
import { userService } from '../../services/api';
import { LoadingSkeleton, ErrorState, EmptyState } from '../../components/StateComponents';
import {
  Avatar, Box, Typography, Button, TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, MenuItem, Select, FormControl, InputLabel, InputAdornment,
  Chip, IconButton, Tooltip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import RefreshIcon from '@mui/icons-material/Refresh';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import FilterListIcon from '@mui/icons-material/FilterList';
import KeyIcon from '@mui/icons-material/Key';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import { toast } from 'react-toastify';

const ROLES = ['Admin', 'Driver', 'Mekanik'];
const ROLE_COLORS = {
  Admin:   { bg: 'rgba(255,82,107,0.12)', color: '#FF8795' },
  Driver:  { bg: 'rgba(255,82,107,0.12)', color: '#FF8795' },
  Mekanik: { bg: 'rgba(255,82,107,0.12)', color: '#FF8795' },
};

const closeResetDialog = () => {
  if (resetting) return;
  setResetTarget(null);
  setResetKey('');
};

const generateKey = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const key = [];
  const randomBytes = new Uint8Array(16);
  while (key.length < 8) {
    crypto.getRandomValues(randomBytes);
    for (const byte of randomBytes) {
      if (byte < 252) key.push(chars[byte % chars.length]);
      if (key.length === 8) break;
    }
  }
  return key.join('');
};

function validateUserForm(form, isEdit) {
  const errors = {};
  if (!form.username.trim())       errors.username = 'Username wajib diisi';
  else if (form.username.length < 3) errors.username = 'Minimal 3 karakter';
  else if (!/^[a-z0-9_]+$/i.test(form.username)) errors.username = 'Hanya huruf, angka, underscore';
  if ((!isEdit || form.key.trim()) && !/^[A-Z0-9]{8}$/.test(form.key)) {
    errors.key = 'Key harus tepat 8 karakter alfanumerik';
  }
  if (!form.role)                  errors.role = 'Role wajib dipilih';
  return errors;
}

export default function AdminGenerateKey() {
  const [users, setUsers]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [search, setSearch]         = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [newKey, setNewKey]         = useState('');
  const searchTimer                 = useRef(null);

  const [modalOpen, setModalOpen]   = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteId, setDeleteId]     = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [resetKey, setResetKey] = useState('');
  const [resetting, setResetting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const emptyForm = { username: '', role: 'Driver', key: '' };
  const [form, setForm]             = useState(emptyForm);

  const fetchData = async (q = search, r = filterRole) => {
    setLoading(true); setError('');
    try {
      const res = await userService.getAll({ search: q, role: r });
      setUsers(res.data);
    } catch { setError('Gagal memuat data user'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSearch = (val) => {
    setSearch(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => fetchData(val, filterRole), 400);
  };

  const handleRoleFilter = (_, val) => {
    const r = val || 'all';
    setFilterRole(r);
    fetchData(search, r);
  };

  const openCreate = () => { setForm({ ...emptyForm, key: generateKey() }); setEditTarget(null); setFormErrors({}); setModalOpen(true); };
  const openEdit   = (u) => { setForm({ username: u.username, role: u.role, key: '' }); setEditTarget(u); setFormErrors({}); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditTarget(null); setFormErrors({}); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateUserForm(form, Boolean(editTarget));
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSubmitting(true);
    try {
      if (editTarget) {
        await userService.update(editTarget.id, form);
        toast.success('User berhasil diperbarui');
      } else {
        await userService.create(form);
        toast.success('User berhasil dibuat');
      }
      setNewKey(form.key);
      closeModal();
      fetchData();
    } catch (err) {
      toast.error(err.message || 'Terjadi kesalahan');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    try {
      await userService.remove(deleteId);
      toast.success('User berhasil dihapus');
      setDeleteId(null);
      fetchData();
    } catch (err) { toast.error(err.message || 'Gagal menghapus user'); }
  };

  const handleResetKey = async () => {
    if (!resetTarget) return;
    const key = generateKey();
    setResetting(true);
    try {
      await userService.update(resetTarget.id, {
        username: resetTarget.username,
        role: resetTarget.role,
        key,
      });
      setResetKey(key);
      toast.success('Key berhasil direset. Simpan key baru.');
      fetchData();
    } catch (err) {
      toast.error(err.message || 'Gagal mereset key');
    } finally {
      setResetting(false);
    }
  };

  return (
    <AppLayout hideNavigation>
      <Box component="main" sx={{
        minHeight: '100vh',
        background: 'radial-gradient(ellipse at 100% 0%, rgba(119,17,48,0.32), transparent 34%), radial-gradient(ellipse at 0% 100%, rgba(64,22,93,0.17), transparent 38%), #0B0612',
      }}>
        <AdminTopBar activePath="/admin/generate-key" />
        <Box component="section" aria-label="Generate Key User" sx={{ maxWidth: 1180, mx: 'auto', px: { xs: 1.5, sm: 2 }, pt: 1.5, pb: 5 }}>
          <Box sx={{
            minHeight: 200,
            px: { xs: 2.25, sm: 3.5 },
            py: { xs: 2.5, sm: 3.25 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
            border: '1px solid rgba(255,110,137,0.16)',
            borderRadius: '18px',
            background: 'radial-gradient(ellipse at 90% 30%, rgba(213,48,85,0.18), transparent 46%), linear-gradient(120deg, rgba(34,22,43,0.98), rgba(19,22,39,0.98))',
          }}>
            <Box sx={{ minWidth: 0, flex: '1 1 420px' }}>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.8, px: 1.2, py: 0.55, mb: 2, border: '1px solid rgba(255,110,137,0.2)', borderRadius: '999px', color: '#FF8D9A', background: 'rgba(255,82,107,0.08)', fontSize: '0.8rem', fontWeight: 700 }}>
                <Box component="span" sx={{ color: '#20D890' }}>●</Box>
                Active
              </Box>
              <Typography component="h1" sx={{
                fontSize: { xs: '2.6rem', sm: '3.2rem', md: '3.6rem' },
                lineHeight: 1.08,
                fontWeight: 900,
                letterSpacing: '-0.05em',
                color: '#FF7C87',
                background: 'linear-gradient(95deg,#FFF6F8 4%,#FF6D79 68%,#F34758 100%)',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                Generate Key
              </Typography>
              <Typography sx={{ mt: 1.1, color: '#C27580', fontSize: { xs: '1rem', sm: '1.1rem' } }}>
                Buat dan kelola kunci akses untuk user dengan mudah dan aman.
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              endIcon={<ArrowForwardIcon />}
              onClick={openCreate}
              aria-label="Tambah user baru"
              sx={{
                minHeight: 48,
                px: 2.5,
                borderRadius: '13px',
                color: '#FFF',
                background: 'linear-gradient(100deg,#F14654,#FF6D75)',
                fontSize: '0.9rem',
                fontWeight: 750,
                '&:hover': { background: 'linear-gradient(100deg,#D9394B,#E84149)' },
              }}
            >
              Tambah User
            </Button>
          </Box>

          <Box sx={{
            mt: 3,
            overflow: 'hidden',
            border: '1px solid rgba(255,110,137,0.14)',
            borderRadius: '18px',
            background: 'linear-gradient(145deg, rgba(17,19,37,0.98), rgba(15,13,28,0.98))',
          }}>
            <Box sx={{ px: { xs: 2, sm: 2.5 }, py: 1.75, display: 'flex', alignItems: 'center', gap: 1.5, borderBottom: '1px solid rgba(255,110,137,0.12)' }}>
              <Box sx={{ width: 42, height: 42, flexShrink: 0, display: 'grid', placeItems: 'center', border: '1px solid rgba(255,105,126,0.24)', borderRadius: '12px', color: '#FF858D', background: 'rgba(255,82,107,0.08)' }}>
                <KeyIcon />
              </Box>
              <Box>
                <Typography sx={{ color: '#F8F3FA', fontSize: '1.2rem', fontWeight: 800, lineHeight: 1.2 }}>
                  Daftar User
                </Typography>
                <Typography sx={{ color: '#C27580', fontSize: '0.8rem', mt: 0.35 }}>
                  {loading ? 'Memuat data user...' : `${users.length} user ditampilkan`}
                </Typography>
              </Box>
            </Box>

            <Box sx={{
              px: { xs: 2, sm: 2.5 },
              py: 1.4,
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              flexWrap: { xs: 'wrap', sm: 'nowrap' },
              borderBottom: '1px solid rgba(255,110,137,0.12)',
              background: 'rgba(255,255,255,0.015)',
            }}>
              <TextField
                placeholder="Cari username..."
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                aria-label="Cari user"
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: '#A16C7A' }} /></InputAdornment> }}
                sx={{
                  flex: 1,
                  minWidth: { xs: '100%', sm: 220 },
                  '& .MuiOutlinedInput-root': {
                    height: 46,
                    color: '#F8F3FA',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.025)',
                    '& fieldset': { borderColor: 'rgba(255,110,137,0.18)' },
                    '&:hover fieldset': { borderColor: 'rgba(255,110,137,0.36)' },
                  },
                  '& input': { fontSize: '0.88rem' },
                }}
              />
              <FormControl size="small" sx={{
                width: { xs: '100%', sm: 190 },
                flexShrink: 0,
                '& .MuiOutlinedInput-root': {
                  height: 46,
                  color: '#F8F3FA',
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.025)',
                  '& fieldset': { borderColor: 'rgba(255,110,137,0.18)' },
                },
              }}>
                <Select
                  value={filterRole}
                  onChange={(e) => handleRoleFilter(null, e.target.value)}
                  aria-label="Filter berdasarkan role"
                  startAdornment={<InputAdornment position="start"><FilterListIcon sx={{ color: '#A16C7A', fontSize: 17 }} /></InputAdornment>}
                  sx={{ fontSize: '0.86rem' }}
                >
                  <MenuItem value="all">Semua Role</MenuItem>
                  {ROLES.map((role) => <MenuItem key={role} value={role}>{role}</MenuItem>)}
                </Select>
              </FormControl>
              <Tooltip title="Refresh data">
                <IconButton onClick={() => fetchData()} aria-label="Refresh data" sx={{
                  width: 46,
                  height: 46,
                  flexShrink: 0,
                  color: '#FF8795',
                  border: '1px solid rgba(255,110,137,0.18)',
                  borderRadius: '12px',
                }}>
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
            </Box>

            {loading && <Box sx={{ p: 2.5 }}><LoadingSkeleton rows={5} height={56} /></Box>}
            {error && <Box sx={{ p: 2.5 }}><ErrorState message={error} onRetry={fetchData} /></Box>}

            {!loading && !error && (
              <TableContainer sx={{ maxWidth: '100%' }}>
                <Table aria-label="Tabel daftar user" sx={{ minWidth: 760 }}>
                  <TableHead>
                    <TableRow sx={{ background: 'rgba(255,255,255,0.025)' }}>
                      {['Username', 'Role', 'Key Akses', 'Aksi'].map((heading) => (
                        <TableCell key={heading} sx={{
                          py: 1.5,
                          color: '#FF818F',
                          fontWeight: 750,
                          borderBottom: '1px solid rgba(255,110,137,0.12)',
                          fontSize: '0.78rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.08em',
                        }}>
                          {heading}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.length === 0 ? (
                      <TableRow><TableCell colSpan={4} sx={{ border: 0 }}><EmptyState message="Tidak ada user ditemukan" /></TableCell></TableRow>
                    ) : users.map((u) => {
                      const rc = ROLE_COLORS[u.role] || {};
                      return (
                        <TableRow key={u.id} hover sx={{
                          '&:hover': { background: 'rgba(255,255,255,0.025)' },
                          '& td': { borderBottom: '1px solid rgba(255,110,137,0.08)' },
                          '&:last-child td': { borderBottom: 0 },
                        }}>
                          <TableCell sx={{ py: 1.5 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.4 }}>
                              <Avatar sx={{ width: 40, height: 40, bgcolor: '#F04F60', color: '#FFF', fontWeight: 800, fontSize: '0.9rem' }}>
                                {u.username?.[0]?.toUpperCase() || 'U'}
                              </Avatar>
                              <Typography sx={{ color: '#F8F3FA', fontSize: '0.94rem', fontWeight: 700 }}>
                                {u.username}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip label={u.role} size="small" sx={{
                              px: 0.45,
                              background: rc.bg,
                              color: rc.color,
                              fontWeight: 700,
                              fontSize: '0.78rem',
                              border: '1px solid rgba(255,110,137,0.14)',
                            }} />
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.8, px: 1.2, py: 0.65, border: '1px solid rgba(255,110,137,0.14)', borderRadius: '10px', color: '#FF8996', background: 'rgba(255,82,107,0.055)', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                              <KeyIcon sx={{ fontSize: 15 }} />
                              Tersimpan aman
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Button
                                size="small"
                                startIcon={<ShuffleIcon />}
                                onClick={() => { setResetKey(''); setResetTarget(u); }}
                                aria-label={`Reset key user ${u.username}`}
                                sx={{ color: '#FF8996', px: 1.2, background: 'rgba(255,82,107,0.08)', '&:hover': { background: 'rgba(255,82,107,0.16)' } }}
                              >
                                Reset Key
                              </Button>
                              <Button
                                size="small"
                                startIcon={<EditIcon />}
                                onClick={() => openEdit(u)}
                                aria-label={`Edit user ${u.username}`}
                                sx={{ color: '#FF8996', px: 1.2, background: 'rgba(255,82,107,0.08)', '&:hover': { background: 'rgba(255,82,107,0.16)' } }}
                              >
                                Update
                              </Button>
                              <Button
                                size="small"
                                startIcon={<DeleteIcon />}
                                onClick={() => setDeleteId(u.id)}
                                aria-label={`Hapus user ${u.username}`}
                                sx={{ color: '#FF8996', px: 1.2, background: 'rgba(255,82,107,0.08)', '&:hover': { background: 'rgba(255,82,107,0.16)' } }}
                              >
                                Hapus
                              </Button>
                            </Box>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </Box>

        {/* Create/Edit Modal */}
        <Dialog open={modalOpen} onClose={closeModal} maxWidth="sm" fullWidth PaperProps={{ sx: { background: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-xl)' } }} aria-labelledby="user-modal-title">
          <DialogTitle id="user-modal-title" sx={{ fontWeight: 700, color: '#F1F5F9' }}>{editTarget ? 'Edit User' : 'Buat User Baru'}</DialogTitle>
          <Box component="form" onSubmit={handleSubmit} noValidate aria-label="Form user">
            <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
              <TextField
                label="Username"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                error={!!formErrors.username}
                helperText={formErrors.username}
                fullWidth required autoFocus
                disabled={!!editTarget}
                inputProps={{ 'aria-required': true }}
              />
              <FormControl fullWidth error={!!formErrors.role} required>
                <InputLabel id="role-select-label">Role</InputLabel>
                <Select labelId="role-select-label" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} label="Role">
                  {ROLES.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                </Select>
              </FormControl>
              <Box>
                <TextField
                  label={editTarget ? 'Key Akses baru (opsional)' : 'Key Akses (8 karakter)'}
                  value={form.key}
                  onChange={(e) => setForm({ ...form, key: e.target.value.toUpperCase().slice(0, 8) })}
                  error={!!formErrors.key}
                  helperText={formErrors.key || (editTarget
                    ? 'Kosongkan untuk mempertahankan key saat ini.'
                    : 'Catat key ini; key hanya ditampilkan setelah disimpan.')}
                  fullWidth
                  required={!editTarget}
                  inputProps={{ maxLength: 8, style: { fontFamily: 'monospace', letterSpacing: '0.2em', fontWeight: 700 }, 'aria-required': !editTarget }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Tooltip title="Generate key acak">
                          <IconButton onClick={() => setForm({ ...form, key: generateKey() })} edge="end" aria-label="Generate key acak">
                            <ShuffleIcon sx={{ color: '#AA2B1D' }} />
                          </IconButton>
                        </Tooltip>
                      </InputAdornment>
                    ),
                  }}
                />
                {!editTarget && (
                  <Typography variant="caption" sx={{ color: '#475569', mt: 0.5, display: 'block' }}>
                    {form.key.length}/8 karakter · Gunakan tombol acak di sebelah kanan
                  </Typography>
                )}
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
              <Button onClick={closeModal} sx={{ color: '#64748B' }} disabled={submitting}>Batal</Button>
              <Button type="submit" variant="contained" disabled={submitting} sx={{ background: 'linear-gradient(135deg,#AA2B1D,#E84545)' }}>
                {submitting ? 'Menyimpan...' : editTarget ? 'Perbarui' : 'Buat User'}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>

        <Dialog open={Boolean(newKey)} onClose={() => setNewKey('')} maxWidth="xs" fullWidth aria-labelledby="new-key-title">
          <DialogTitle id="new-key-title">Simpan key akses</DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Key ini hanya ditampilkan sekarang. Simpan dengan aman sebelum menutup.
            </Typography>
            <Box display="flex" alignItems="center" justifyContent="space-between" gap={1}>
              <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, letterSpacing: '0.2em' }}>
                {newKey}
              </Typography>
              <Tooltip title="Salin key">
                <IconButton
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(newKey);
                      toast.info('Key disalin!', { autoClose: 1500 });
                    } catch {
                      toast.error('Gagal menyalin key. Silakan salin secara manual.');
                    }
                  }}
                  aria-label="Salin key baru"
                >
                  <ContentCopyIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setNewKey('')}>Saya sudah menyimpan key</Button>
          </DialogActions>
        </Dialog>

        <Dialog
          open={Boolean(resetTarget)}
          onClose={() => {
            if (!resetting && !resetKey) closeResetDialog();
          }}
          maxWidth="xs"
          fullWidth
          aria-labelledby="reset-key-title"
        >
          <DialogTitle id="reset-key-title" sx={{ color: '#F8F3FA', fontWeight: 800 }}>
            {resetKey ? `Key baru untuk ${resetTarget?.username}` : 'Reset key akses?'}
          </DialogTitle>
          <DialogContent>
            {resetKey ? (
              <>
                <Typography sx={{ color: '#B8AFBF', fontSize: '0.95rem', mb: 2 }}>
                  Key ini hanya ditampilkan sekarang. Salin dan berikan dengan aman kepada user.
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, p: 1.5, border: '1px solid rgba(255,110,137,0.2)', borderRadius: '12px', background: 'rgba(255,82,107,0.06)' }}>
                  <Typography sx={{ color: '#FFF', fontFamily: 'monospace', fontSize: '1.1rem', fontWeight: 800, letterSpacing: '0.18em' }}>
                    {resetKey}
                  </Typography>
                  <Tooltip title="Salin key">
                    <IconButton
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(resetKey);
                          toast.info('Key disalin!', { autoClose: 1500 });
                        } catch {
                          toast.error('Gagal menyalin key. Silakan salin secara manual.');
                        }
                      }}
                      aria-label="Salin key baru"
                      sx={{ color: '#FF8996' }}
                    >
                      <ContentCopyIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </>
            ) : (
              <Typography sx={{ color: '#B8AFBF', fontSize: '0.95rem' }}>
                Key untuk <Box component="span" sx={{ color: '#FFF', fontWeight: 750 }}>{resetTarget?.username}</Box> akan diganti. Key lama tidak bisa digunakan untuk login berikutnya, dan key baru hanya ditampilkan sekali.
              </Typography>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
            {resetKey ? (
              <Button onClick={closeResetDialog} sx={{ color: '#FF8996' }}>Saya sudah menyimpan key</Button>
            ) : (
              <>
                <Button onClick={closeResetDialog} sx={{ color: '#A89EAF' }} disabled={resetting}>Batal</Button>
                <Button onClick={handleResetKey} variant="contained" disabled={resetting} startIcon={<ShuffleIcon />} sx={{ background: 'linear-gradient(100deg,#F14654,#FF6D75)' }}>
                  {resetting ? 'Mereset...' : 'Reset & lihat key'}
                </Button>
              </>
            )}
          </DialogActions>
        </Dialog>

        {/* Delete dialog */}
        <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} PaperProps={{ sx: { background: '#111827', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--radius-xl)' } }} aria-labelledby="del-user-title">
          <DialogTitle id="del-user-title" sx={{ color: '#EF4444', fontWeight: 700 }}>Hapus User?</DialogTitle>
          <DialogContent><Typography sx={{ color: '#94A3B8' }}>User ini akan dihapus secara permanen.</Typography></DialogContent>
          <DialogActions sx={{ pb: 2, px: 2 }}>
            <Button onClick={() => setDeleteId(null)} sx={{ color: '#64748B' }}>Batal</Button>
            <Button variant="contained" color="error" onClick={handleDelete}>Hapus</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AppLayout>
  );
}

// [Commit 9/15] Prefix unik untuk generate token key akses otomatis per role akun
export const ROLE_KEY_PREFIX = { Admin: 'ADM', Driver: 'DRV', Mekanik: 'MEK' };

// [Commit 10/15] Fungsi pembantu pembuat string acak alfanumerik untuk token key akses
export const generateRandomToken = (len = 5) => Math.random().toString(36).substring(2, 2 + len).toUpperCase();

// [Commit 11/15] Validasi kelengkapan panjang karakter username minimal 3 karakter
export const validateUsername = (name) => Boolean(name && name.trim().length >= 3);

// [Commit 12/15] Feedback pesan saat berhasil menyalin token key akses ke clipboard
export const COPY_SUCCESS_MSG = 'Key berhasil disalin ke clipboard!';

// [Commit 13/15] Daftar pilihan filter kategori role untuk toggle button antarmuka
export const FILTER_ROLE_OPTIONS = ['All', 'Admin', 'Driver', 'Mekanik'];

// [Commit 14/15] Helper filter daftar user berdasarkan role yang sedang dipilih admin
export const filterUsersByRole = (users, role) => role === 'All' ? users : users.filter((u) => u.role === role);

// [Commit 15/15] Konstanta pesan konfirmasi pencabutan hak akses / hapus akun pengguna
export const DELETE_USER_CONFIRM = 'Hapus akun user ini dari sistem? Key akses akan hangus.';
