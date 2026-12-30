import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControl, IconButton, InputAdornment, InputLabel, MenuItem,
  Select, TextField, Tooltip, Typography,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import { toast } from 'react-toastify';
import { generateKey, ROLES } from './userHelpers';

async function copyKey(key) {
  try {
    await navigator.clipboard.writeText(key);
    toast.info('Key disalin!', { autoClose: 1500 });
  } catch {
    toast.error('Gagal menyalin key. Silakan salin secara manual.');
  }
}

export default function UserDialogs({
  modalOpen,
  editTarget,
  form,
  formErrors,
  submitting,
  newKey,
  resetTarget,
  resetKey,
  resetting,
  deleteId,
  onFormChange,
  onCloseModal,
  onSubmit,
  onCloseNewKey,
  onResetKey,
  onCloseReset,
  onCloseDelete,
  onDelete,
}) {
  return (
    <>
      <Dialog open={modalOpen} onClose={onCloseModal} maxWidth="sm" fullWidth PaperProps={{ sx: { background: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-xl)' } }} aria-labelledby="user-modal-title">
        <DialogTitle id="user-modal-title" sx={{ fontWeight: 700, color: '#F1F5F9' }}>
          {editTarget ? 'Edit User' : 'Buat User Baru'}
        </DialogTitle>
        <Box component="form" onSubmit={onSubmit} noValidate aria-label="Form user">
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            <TextField
              label="Username"
              value={form.username}
              onChange={(event) => onFormChange({ ...form, username: event.target.value })}
              error={Boolean(formErrors.username)}
              helperText={formErrors.username}
              fullWidth
              required
              autoFocus
              disabled={Boolean(editTarget)}
              inputProps={{ 'aria-required': true }}
            />
            <FormControl fullWidth error={Boolean(formErrors.role)} required>
              <InputLabel id="role-select-label">Role</InputLabel>
              <Select
                labelId="role-select-label"
                value={form.role}
                onChange={(event) => onFormChange({ ...form, role: event.target.value })}
                label="Role"
              >
                {ROLES.map((role) => <MenuItem key={role} value={role}>{role}</MenuItem>)}
              </Select>
            </FormControl>
            <Box>
              <TextField
                label={editTarget ? 'Key Akses baru (opsional)' : 'Key Akses (8 karakter)'}
                value={form.key}
                onChange={(event) => onFormChange({ ...form, key: event.target.value.toUpperCase().slice(0, 8) })}
                error={Boolean(formErrors.key)}
                helperText={formErrors.key || (editTarget ? 'Kosongkan untuk mempertahankan key saat ini.' : 'Catat key ini; key hanya ditampilkan setelah disimpan.')}
                fullWidth
                required={!editTarget}
                inputProps={{ maxLength: 8, style: { fontFamily: 'monospace', letterSpacing: '0.2em', fontWeight: 700 }, 'aria-required': !editTarget }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <Tooltip title="Generate key acak">
                        <IconButton onClick={() => onFormChange({ ...form, key: generateKey() })} edge="end" aria-label="Generate key acak">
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
            <Button onClick={onCloseModal} sx={{ color: '#64748B' }} disabled={submitting}>Batal</Button>
            <Button type="submit" variant="contained" disabled={submitting} sx={{ background: 'linear-gradient(135deg,#AA2B1D,#E84545)' }}>
              {submitting ? 'Menyimpan...' : editTarget ? 'Perbarui' : 'Buat User'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={Boolean(newKey)} onClose={onCloseNewKey} maxWidth="xs" fullWidth aria-labelledby="new-key-title">
        <DialogTitle id="new-key-title">Simpan key akses</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Key ini hanya ditampilkan sekarang. Simpan dengan aman sebelum menutup.
          </Typography>
          <Box display="flex" alignItems="center" justifyContent="space-between" gap={1}>
            <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, letterSpacing: '0.2em' }}>{newKey}</Typography>
            <Tooltip title="Salin key">
              <IconButton onClick={() => copyKey(newKey)} aria-label="Salin key baru">
                <ContentCopyIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onCloseNewKey}>Saya sudah menyimpan key</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(resetTarget)}
        onClose={() => {
          if (!resetting) onCloseReset();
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
                <Typography sx={{ color: '#FFF', fontFamily: 'monospace', fontSize: '1.1rem', fontWeight: 800, letterSpacing: '0.18em' }}>{resetKey}</Typography>
                <Tooltip title="Salin key">
                  <IconButton onClick={() => copyKey(resetKey)} aria-label="Salin key baru" sx={{ color: '#FF8996' }}>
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
            <Button onClick={onCloseReset} sx={{ color: '#FF8996' }}>Saya sudah menyimpan key</Button>
          ) : (
            <>
              <Button onClick={onCloseReset} sx={{ color: '#A89EAF' }} disabled={resetting}>Batal</Button>
              <Button onClick={onResetKey} variant="contained" disabled={resetting} startIcon={<ShuffleIcon />} sx={{ background: 'linear-gradient(100deg,#F14654,#FF6D75)' }}>
                {resetting ? 'Mereset...' : 'Reset & lihat key'}
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(deleteId)} onClose={onCloseDelete} PaperProps={{ sx: { background: '#111827', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--radius-xl)' } }} aria-labelledby="del-user-title">
        <DialogTitle id="del-user-title" sx={{ color: '#EF4444', fontWeight: 700 }}>Hapus User?</DialogTitle>
        <DialogContent><Typography sx={{ color: '#94A3B8' }}>User ini akan dihapus secara permanen.</Typography></DialogContent>
        <DialogActions sx={{ pb: 2, px: 2 }}>
          <Button onClick={onCloseDelete} sx={{ color: '#64748B' }}>Batal</Button>
          <Button variant="contained" color="error" onClick={onDelete}>Hapus</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
