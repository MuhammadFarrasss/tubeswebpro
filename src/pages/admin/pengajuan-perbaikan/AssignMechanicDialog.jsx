import { Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, MenuItem, Select, Typography } from '@mui/material';

export default function AssignMechanicDialog({ item, mechanics, selectedMechanic, mechanicError, submitting, onSelect, onClose, onSubmit }) {
  return (
    <Dialog open={Boolean(item)} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { background: '#161122', border: '1px solid rgba(255,110,137,0.2)', borderRadius: '18px', color: '#F8F3FA' } }}>
      <DialogTitle sx={{ fontWeight: 800 }}>Assign Mekanik</DialogTitle>
      <DialogContent>
        <Typography sx={{ color: '#9D95A6', mb: 2, fontSize: '0.88rem' }}>
          Kendaraan: <strong style={{ color: '#F8F3FA' }}>{item?.kendaraan?.merek || '-'}</strong>
        </Typography>
        <FormControl fullWidth error={Boolean(mechanicError)} required>
          <InputLabel>Pilih Mekanik</InputLabel>
          <Select value={selectedMechanic} onChange={(event) => onSelect(event.target.value)} label="Pilih Mekanik">
            {mechanics.map((mechanic) => <MenuItem key={mechanic.id} value={mechanic.id}>{mechanic.username}</MenuItem>)}
          </Select>
          {mechanicError && <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>{mechanicError}</Typography>}
        </FormControl>
      </DialogContent>
      <DialogActions sx={{ pb: 2.25, px: 2.5, gap: 1 }}>
        <Button onClick={onClose} disabled={submitting} sx={{ color: '#9D95A6' }}>Batal</Button>
        <Button variant="contained" onClick={onSubmit} disabled={submitting} sx={{ background: 'linear-gradient(100deg,#E84D56,#C93346)' }}>
          {submitting ? 'Memproses...' : 'Approve'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

