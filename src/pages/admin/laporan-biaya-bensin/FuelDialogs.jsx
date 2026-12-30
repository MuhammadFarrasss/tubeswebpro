import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Tooltip, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { formatCurrencyIDR } from '../../../utils/format';

export function FuelImagePreview({ preview, onClose }) {
  return (
    <Dialog open={Boolean(preview)} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { background: '#161122', border: '1px solid rgba(255,110,137,0.2)', borderRadius: '16px', color: '#F8F3FA' } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography sx={{ fontWeight: 700 }}>{preview?.title}</Typography>
        <IconButton onClick={onClose} aria-label="Tutup pratinjau"><CloseIcon /></IconButton>
      </DialogTitle>
      <DialogContent>{preview && <Box component="img" src={preview.src} alt={preview.title} sx={{ width: '100%', maxHeight: '72vh', objectFit: 'contain', borderRadius: '8px' }} />}</DialogContent>
    </Dialog>
  );
}

export function ReimburseDialog({ target, proofPreview, proofError, submitting, onProofChange, onCopy, onClose, onSubmit }) {
  return (
    <Dialog open={Boolean(target)} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { background: '#161122', border: '1px solid rgba(255,110,137,0.2)', borderRadius: '18px', color: '#F8F3FA' } }}>
      <DialogTitle sx={{ fontWeight: 800 }}>Upload Bukti Reimburse</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2 }}>
        {target && (
          <Box sx={{ p: 1.75, borderRadius: '12px', border: '1px solid rgba(255,110,137,0.16)', bgcolor: 'rgba(255,255,255,0.03)', display: 'grid', gap: 0.6 }}>
            <Typography sx={{ color: '#9D95A6', fontSize: '0.8rem' }}>Driver: <strong style={{ color: '#F8F3FA' }}>{target.driver?.username || 'N/A'}</strong></Typography>
            <Typography sx={{ color: '#9D95A6', fontSize: '0.8rem' }}>Nominal Transfer: <strong style={{ color: '#34D399' }}>{formatCurrencyIDR(target.nominal)}</strong></Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
              <Typography sx={{ color: '#9D95A6', fontSize: '0.8rem' }}>Tujuan: <strong style={{ color: '#F8F3FA' }}>{target.bank || 'Bank belum diisi'}{target.no_rekening ? ` • ${target.no_rekening}` : ''}</strong></Typography>
              {target.no_rekening && (
                <Tooltip title="Salin nomor rekening"><IconButton size="small" onClick={() => onCopy(target.no_rekening)} aria-label="Salin nomor rekening" sx={{ color: '#DF6D70' }}><ContentCopyIcon sx={{ fontSize: 15 }} /></IconButton></Tooltip>
              )}
            </Box>
          </Box>
        )}
        <Box>
          <Typography sx={{ color: '#E2DAE8', fontSize: '0.82rem', fontWeight: 700, mb: 1 }}>Bukti Transfer <Box component="span" sx={{ color: '#EF4444' }}>*</Box></Typography>
          <Box component="label" htmlFor="reimburse-proof-upload" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 150, p: 2, borderRadius: '12px', border: proofError ? '2px dashed #EF4444' : '2px dashed rgba(255,110,137,0.28)', bgcolor: proofPreview ? 'transparent' : 'rgba(255,255,255,0.02)', cursor: 'pointer' }}>
            {proofPreview
              ? <Box component="img" src={proofPreview} alt="Preview bukti transfer" sx={{ maxHeight: 190, maxWidth: '100%', objectFit: 'contain', borderRadius: '8px' }} />
              : <><CloudUploadOutlinedIcon sx={{ fontSize: 34, color: proofError ? '#F87171' : '#DF6D70', mb: 1 }} /><Typography sx={{ color: '#CFC6D8', fontSize: '0.82rem', textAlign: 'center', fontWeight: 600 }}>Klik untuk upload bukti transfer</Typography><Typography sx={{ color: '#8E8699', fontSize: '0.74rem', mt: 0.35 }}>Wajib JPEG, PNG, atau WebP (maks. 1 MB)</Typography></>}
            <input id="reimburse-proof-upload" type="file" accept=".jpg,.jpeg,.png,.webp" hidden onChange={onProofChange} aria-label="Upload bukti transfer reimburse" />
          </Box>
          {proofError && <Typography role="alert" sx={{ color: '#F87171', fontSize: '0.78rem', mt: 0.75 }}>{proofError}</Typography>}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={onClose} disabled={submitting} sx={{ color: '#9D95A6' }}>Batal</Button>
        <Button variant="contained" onClick={onSubmit} disabled={submitting} sx={{ background: 'linear-gradient(100deg,#EC5E63,#DC4550)' }}>{submitting ? 'Mengirim...' : 'Kirim & Selesaikan'}</Button>
      </DialogActions>
    </Dialog>
  );
}
